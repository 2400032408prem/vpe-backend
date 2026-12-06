package com.vpe.backend;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.boot.test.web.server.LocalServerPort;
import java.net.*;
import java.net.http.*;
import java.time.LocalDate;
import tools.jackson.databind.ObjectMapper;
import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT,
    properties = {"vpe.mail.preview-directory=target/test-mail","vpe.local.admin-password=admin-test-password", "vpe.local.engineer-password=engineer-test-password"})
@ActiveProfiles("local")
class VpeBackendApplicationTests {
    @LocalServerPort int port;
    final ObjectMapper json = new ObjectMapper();

    class Browser {
        final HttpClient http = HttpClient.newBuilder()
            .cookieHandler(new CookieManager(null, CookiePolicy.ACCEPT_ALL)).build();

        String call(String method, String path, String body, int expected) throws Exception {
            URI base = URI.create("http://127.0.0.1:" + port + "/api/");
            var builder = HttpRequest.newBuilder(base.resolve(path));
            if (body != null) {
                var csrf = http.send(HttpRequest.newBuilder(base.resolve("csrf")).build(), HttpResponse.BodyHandlers.ofString());
                var token = json.readTree(csrf.body());
                builder.header(token.get("headerName").asString(), token.get("token").asString());
                builder.header("Content-Type", path.equals("login") ? "application/x-www-form-urlencoded" : "application/json");
            }
            var response = http.send(builder.method(method, body == null ? HttpRequest.BodyPublishers.noBody() :
                HttpRequest.BodyPublishers.ofString(body)).build(), HttpResponse.BodyHandlers.ofString());
            assertEquals(expected, response.statusCode(), method + " " + path + " " + response.body());
            return response.body();
        }

        void login(String email, String password) throws Exception {
            call("POST", "login", "username=" + email + "&password=" + password, 204);
        }

        void customer(String email) throws Exception {
            call("POST", "accounts", "{\"name\":\"Operator\",\"email\":\"" + email + "\",\"password\":\"customer-test-password\"}", 201);
            login(email, "customer-test-password");
        }
    }

	@Test
	void customerToEngineerWorkflow() throws Exception {
        Browser customer = new Browser();
        customer.call("GET", "complaints", null, 401);
        customer.customer("operator@example.com");
        customer.call("POST", "complaints", "{}", 400);
        var ticket = json.readTree(customer.call("POST", "complaints",
            "{\"title\":\"Compressor stopped\",\"category\":\"Repair\",\"description\":\"Motor trips\",\"location\":\"Bay 3\"}", 201));
        String path = "complaints/" + ticket.get("id").asString();
        customer.call("PUT", path + "/status", "{\"status\":\"Under Review\",\"remark\":\"Review\"}", 403);
        Browser second = new Browser();
        second.customer("other@example.com");
        assertEquals("[]", second.call("GET", "complaints", null, 200));
        second.call("GET", path, null, 404);
        String dispatch = "{\"assignedEngineer\":\"engineer@vpe.test\",\"scheduledDate\":\"" + LocalDate.now() + "\"}";
        customer.call("PUT", path + "/schedule", dispatch, 403);
        Browser engineer = new Browser();
        engineer.login("engineer@vpe.test", "engineer-test-password");
        engineer.call("GET", path, null, 404);
        Browser admin = new Browser();
        admin.login("admin@vpe.test", "admin-test-password");
        admin.call("PUT", path + "/status", "{\"status\":\"Resolved\",\"remark\":\"Premature closure\"}", 409);
        admin.call("PUT", path + "/schedule", dispatch, 200);
        admin.call("POST", "logout", "", 204);
        admin.login("admin@vpe.test", "admin-test-password");
        engineer.call("PUT", path + "/status", "{\"status\":\"In Progress\",\"remark\":\"On site\"}", 200);
        String report = "{\"visitDate\":\"" + LocalDate.now() + "\",\"inspectionFindings\":\"Loose contact\",\"workPerformed\":\"Repaired contact\",\"completionStatus\":\"Fully Operational\"}";
        engineer.call("PUT", path + "/report", report, 200);
        engineer.call("PUT", path + "/report", report, 409);
        admin.call("PUT", path + "/status", "{\"status\":\"Resolved\",\"remark\":\"Customer confirmed\"}", 200);
        assertEquals("Resolved", json.readTree(customer.call("GET", path, null, 200)).get("status").asString());
        String review = json.writeValueAsString(java.util.Map.of("complaintId",ticket.get("id").asString(),"title","Resolved quickly","rating",5,"feedback","Working after repair"));
        String reviewId = json.readTree(customer.call("POST","customer/reviews",review,200)).get("id").asString();
        customer.call("POST","customer/reviews",review,409);
        assertFalse(second.call("GET","public/reviews",null,200).contains("Resolved quickly"));
        admin.call("PUT","admin/reviews/"+reviewId,"{\"status\":\"Approved\"}",200);
        assertTrue(second.call("GET","public/reviews",null,200).contains("Resolved quickly"));
        assertFalse(second.call("GET","public/reviews",null,200).contains(ticket.get("id").asString()));

        var note = json.readTree(customer.call("GET","notifications",null,200)).get(0);
        String mark = "notifications/"+note.get("id").asString()+"/read";
        second.call("PUT",mark,"{}",404);
        customer.call("PUT",mark,"{}",204);
        customer.call("GET","admin/accounts",null,403);
        assertTrue(admin.call("GET","admin/outbox",null,200).contains("operator@example.com"));
        second.call("GET",path+"/files",null,404);

        String original="machine-photo-placeholder";
        var csrf=json.readTree(customer.call("GET","csrf",null,200));
        String boundary="VpeTestBoundary";
        String multipart="--"+boundary+"\r\nContent-Disposition: form-data; name=\"file\"; filename=\"sample.txt\"\r\nContent-Type: text/plain\r\n\r\n"+original+"\r\n--"+boundary+"--\r\n";
        var upload=HttpRequest.newBuilder(URI.create("http://127.0.0.1:"+port+"/api/"+path+"/files"))
            .header(csrf.get("headerName").asString(),csrf.get("token").asString()).header("Content-Type","multipart/form-data; boundary="+boundary)
            .POST(HttpRequest.BodyPublishers.ofString(multipart)).build();
        var uploaded=customer.http.send(upload,HttpResponse.BodyHandlers.ofString());
        assertEquals(201,uploaded.statusCode(),uploaded.body());
        String download=path+"/files/"+json.readTree(uploaded.body()).get("id").asString();
        assertEquals(original,engineer.call("GET",download,null,200));
        second.call("GET",download,null,404);

	}


    @Test
    void staffProvisioningAndSessionProtection() throws Exception {
        Browser admin = new Browser();
        Browser customer = new Browser();
        customer.customer("provisioning-check@example.com");
        String staff = "{\"name\":\"Field Engineer\",\"email\":\"new-engineer@example.com\"}";
        customer.call("POST", "admin/engineers", staff, 403);
        admin.login("admin@vpe.test", "admin-test-password");
        admin.call("POST", "admin/engineers", null, 403);
        var created = json.readTree(admin.call("POST", "admin/engineers", staff, 201));
        assertEquals("engineer", created.get("role").asString());
        admin.call("POST", "admin/engineers", staff, 409);
        admin.call("POST", "logout", "", 204);
        admin.call("GET", "admin/accounts", null, 401);
    }

    @Test
    void directoryAndEquipmentWorkflows() throws Exception {
        Browser guest=new Browser(), admin=new Browser(), operator=new Browser(), other=new Browser();
        String vendor="{\"vendorName\":\"Parts Co\",\"category\":\"Parts\",\"contactPerson\":\"Sam\",\"email\":\"parts@example.com\",\"phone\":\"1234567890\",\"location\":\"Bay 1\"}";
        guest.call("POST","public/vendors",vendor,204);
        guest.call("GET","admin/vendors",null,401);
        admin.login("admin@vpe.test","admin-test-password");
        String id=json.readTree(admin.call("GET","admin/vendors",null,200)).get(0).get("id").asString();
        admin.call("PUT","admin/vendors/"+id,"{\"status\":\"Approved\"}",200);
        String enquiry="{\"name\":\"Sam\",\"company\":\"Co\",\"email\":\"sam@example.com\",\"mobile\":\"1234567890\",\"enquiryType\":\"Repair\",\"message\":\"Please call back\"}";
        guest.call("POST","public/enquiries",enquiry,204);
        id=json.readTree(admin.call("GET","admin/enquiries",null,200)).get(0).get("id").asString();
        admin.call("PUT","admin/enquiries/"+id+"/close","{}",200);
        String catalog="{\"kind\":\"service\",\"name\":\"Test listing\",\"description\":\"Repair service\",\"active\":true}";
        id=json.readTree(admin.call("POST","admin/catalog",catalog,200)).get("id").asString();
        assertTrue(guest.call("GET","public/catalog",null,200).contains("Test listing"));
        admin.call("PUT","admin/catalog/"+id,catalog.replace("true","false"),200);
        assertFalse(guest.call("GET","public/catalog",null,200).contains("Test listing"));
        operator.customer("plant@example.com"); other.customer("otherplant@example.com");
        operator.call("PUT","me","{\"name\":\"Plant Manager\",\"location\":\"Unit 2\"}",200);
        assertTrue(operator.call("GET","me",null,200).contains("Unit 2"));
        id=json.readTree(operator.call("POST","customer/machines","{\"name\":\"Pump\",\"category\":\"Pumps\",\"model\":\"A\",\"serialNo\":\"P01\"}",200)).get("id").asString();
        String task="{\"machineId\":\""+id+"\",\"task\":\"Inspection\",\"dueDate\":\"2027-01-01\"}";
        other.call("POST","customer/maintenance",task,404);
        id=json.readTree(operator.call("POST","customer/maintenance",task,200)).get("id").asString();
        other.call("PUT","customer/maintenance/"+id+"/complete","{}",404);
        operator.call("PUT","customer/maintenance/"+id+"/complete","{}",200);
    }

    @Test
    void recoveryInvalidatesExistingSessions() throws Exception {
        Browser user=new Browser(), guest=new Browser();
        String email="reset-"+java.util.UUID.randomUUID()+"@example.com";
        user.customer(email);
        guest.call("POST","recovery",json.writeValueAsString(java.util.Map.of("email",email)),204);
        String code;
        try(var files=java.nio.file.Files.list(java.nio.file.Path.of("target/test-mail"))) {
            var it=files.iterator(); String found=null;
            while(it.hasNext()) {
                String mail=java.nio.file.Files.readString(it.next());
                if(mail.contains("To: "+email+"\n") && mail.contains("password recovery")) found=mail.strip().lines().reduce((a,b)->b).orElseThrow();
            }
            assertNotNull(found); code=found;
        }
        String reset=json.writeValueAsString(java.util.Map.of("email",email,"code",code,"password","new-customer-password"));
        guest.call("POST","recovery/reset",reset,204);
        guest.call("POST","recovery/reset",reset,400);
        user.call("GET","me",null,401);
        guest.login(email,"new-customer-password");
    }
}
