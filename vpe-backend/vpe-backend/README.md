# VPE backend on Windows

## Run the application

Open PowerShell. The inner folder contains pom.xml and the Maven wrapper. These settings select the installed Temurin JDK for this terminal session.

```powershell
Set-Location -LiteralPath 'S:\VPE(backend)\vpe-backend\vpe-backend'
$env:JAVA_HOME = 'C:\Program Files\Eclipse Adoptium\jdk-21.0.13.10002-hotspot'
$env:Path = "$env:JAVA_HOME\bin;$env:Path"
java -version
javac -version
.\mvnw.cmd -version
.\mvnw.cmd verify
.\mvnw.cmd spring-boot:run "-Dspring-boot.run.profiles=local"
```

Leave the server terminal open. Press Ctrl+C there to stop it. In a second PowerShell window, run:

```powershell
Invoke-RestMethod http://127.0.0.1:8080/actuator/health
```

Look for `UP`. The local profile listens on your laptop and keeps records in memory. Restarting it clears accounts, requests and reports.

## Your first service request

Run these commands in the second window. Use sample details. A web session holds the login cookie. Spring also issues a CSRF token for requests that change data.

```powershell
$api = 'http://127.0.0.1:8080/api'
$session = New-Object Microsoft.PowerShell.Commands.WebRequestSession

function Get-VpeHeaders {
    $csrf = Invoke-RestMethod "$api/csrf" -WebSession $session
    $headers = @{}
    $headers[$csrf.headerName] = $csrf.token
    return $headers
}

$account = @{
    name = 'Practice Customer'
    email = 'learner@example.com'
    password = 'local-practice-only'
    company = 'Practice Plant'
} | ConvertTo-Json

Invoke-RestMethod "$api/accounts" -Method Post -ContentType 'application/json' -Body $account -WebSession $session -Headers (Get-VpeHeaders)
Invoke-RestMethod "$api/login" -Method Post -Body @{username='learner@example.com'; password='local-practice-only'} -WebSession $session -Headers (Get-VpeHeaders)
Invoke-RestMethod "$api/me" -WebSession $session

$request = @{
    title = 'Compressor stopped'
    category = 'Repair'
    description = 'The motor trips during startup.'
    location = 'Bay 3'
} | ConvertTo-Json

$ticket = Invoke-RestMethod "$api/complaints" -Method Post -ContentType 'application/json' -Body $request -WebSession $session -Headers (Get-VpeHeaders)
$ticket | Select-Object token, title, status
Invoke-RestMethod "$api/complaints/$($ticket.id)" -WebSession $session
```

Registration returns 201. Login returns 204 with an empty body. The last command returns your saved complaint with status `Submitted`. To repeat in the same server run, reuse the account and skip registration.

## Follow the Java code

1. Open `src/main/java/com/vpe/backend/ComplaintController.java`. Spring maps `POST /api/complaints` to `submit`. The request body supplies the issue and location. Spring validates required fields, and the controller takes ownership details from the signed-in account.
2. Open `ComplaintRepository.java`. The controller calls `insert`. The local implementation saves the complaint in a concurrent map. Status changes and their history entries are written together.
3. Open `PortalSecurity.java`. Its URL rules allow customers to submit, admins to schedule, and engineers to file reports. The controller also checks which engineer received the assignment.
4. Open `src/test/java/com/vpe/backend/VpeBackendApplicationTests.java`. The test starts a real web server on a free port and uses separate cookie sessions for two customers, an admin and an engineer.

## Dispatch and reporting contract

For manual staff testing, set `VPE_LOCAL_ADMIN_PASSWORD` and `VPE_LOCAL_ENGINEER_PASSWORD` in the server terminal before starting the local profile. Supply your own local passwords. This provisions `admin@vpe.test` and `engineer@vpe.test` respectively. Public registration creates customer accounts only.

| Method and route | Who uses it | Request or result |
| --- | --- | --- |
| GET /api/complaints | Signed-in account | Own requests for customers, assigned requests for engineers, all requests for admins |
| GET /api/complaints/{id} | Same visibility as list | Complaint, history and report |
| PUT /api/complaints/{id}/schedule | Admin | assignedEngineer email and scheduledDate as YYYY-MM-DD |
| PUT /api/complaints/{id}/status | Admin or assigned engineer | status and remark. Admin reviews a submitted ticket or resolves a completed ticket. Assigned engineer starts a scheduled ticket. |
| PUT /api/complaints/{id}/report | Assigned engineer | visitDate, inspectionFindings, workPerformed, completionStatus, optional toolsAndMaterials and engineerRemarks. Completes a job in progress. |
| POST /api/logout | Signed-in account | Ends the session |

Use JSON for data endpoints and form-encoded username and password for login. Fetch a fresh CSRF token after login or logout. Calls from a local Vite frontend can use a same-origin dev proxy for `/api` targeting `http://127.0.0.1:8080`.

## Integrated portal

From the workspace root run `./run-portal.ps1 -Port 8080` in PowerShell. The launcher builds React, runs the Spring integration tests, packages the frontend inside `target/vpe-portal.jar`, and starts both on the same port. Use the passwords you chose at startup for `admin@vpe.test` and `engineer@vpe.test`. Customer registration is available at `/register`. Test vendor registration at the bottom of `/vendor-experience` and enquiries at the bottom of `/contact`.

Customer accounts can edit their profile, register equipment, schedule maintenance, submit tickets, upload attachments, and review completed work. Open a ticket to record a voice note, download files, or export the completed report. A browser needs microphone access for recording. Service analytics total the downtime, labour and INR charges recorded by engineers. Missing measurements are excluded. The fault guide searches the existing industry reference material.

Admins manage catalogue entries, engineers, enquiries, vendor decisions, review moderation and ticket dispatch. Approved reviews appear on `/reviews`. Services and industries have an editable directory alongside their public informational pages. Field engineers submit work performed, tools, findings and measurements for assigned work. Ticket events generate role-scoped notifications and queued email deliveries.

### Mail and account recovery

With the local profile, mail previews are written to `target/local-mail` under the backend working directory. Use **Forgot password?** on the login page and open the most recent recovery message in that folder to retrieve the single-use code. It expires after 15 minutes. Resetting the password expires active sessions. Local staff accounts with the reserved test domain take their passwords from the startup environment. Additional engineers with ordinary work addresses can activate using recovery.

For real mail, configure `SPRING_MAIL_HOST`, `SPRING_MAIL_PORT`, `SPRING_MAIL_USERNAME`, `SPRING_MAIL_PASSWORD`, `SPRING_MAIL_PROPERTIES_MAIL_SMTP_AUTH`, `SPRING_MAIL_PROPERTIES_MAIL_SMTP_STARTTLS_ENABLE`, `SPRING_MAIL_PROPERTIES_MAIL_SMTP_STARTTLS_REQUIRED` and `VPE_MAIL_FROM` to match your provider. Set `VPE_MAIL_DISPATCH` to the operations inbox. Supply credentials through the host's secret settings. A configured SMTP sender takes precedence over previews. Ticket messages are attempted up to three times and admins can retry a failed delivery. “Sent” means the SMTP relay accepted the message. Delivery to an actual production mailbox requires a provider acceptance test.

### Database and deployment handoff

Persist accounts with unique normalized email, tickets with unique tracking token, visit reports, ordered status history, catalogue, vendors, enquiries, verified reviews (unique complaint), machines, maintenance, notices, attachment metadata/content and mail outbox state. Replace the local repositories, move transient controller/service maps to database-backed stores, and implement transactional uniqueness, ownership checks and atomic ticket/outbox updates. Recovery grants should remain hashed, single-use and time-limited. Use shared session storage if deploying multiple instances. Test restart persistence, concurrent dispatch, migration and restore against the selected engine. Local mail previews are filesystem artifacts and may contain personal data or short-lived recovery codes.

The combined JAR serves the React UI and API from one origin. For a hosted installation, deploy it on a Java 21 host behind HTTPS with the database-backed profile, configure secure session cookies, trusted proxy settings, mail credentials, monitoring and backups, and verify with staging accounts before switching the public URL. If keeping the frontend on Vercel, configure its `/api/*` reverse proxy to the hosted backend before the SPA fallback. The loopback address refers to the current computer and cannot serve remote visitors. Use a trusted edge rate limiter for deployment; the local process limits public form attempts per network peer.
