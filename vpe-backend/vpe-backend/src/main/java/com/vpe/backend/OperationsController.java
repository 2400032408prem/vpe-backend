package com.vpe.backend;

import java.security.Principal;
import java.util.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import com.vpe.backend.OperationsRepository.*;

@RestController
@RequestMapping("/api")
class OperationsController {
    private final OperationsRepository db;
    private final ComplaintRepository tickets;
    private final PortalAccounts accounts;
    OperationsController(OperationsRepository db, ComplaintRepository tickets, PortalAccounts accounts) {
        this.db = db; this.tickets = tickets; this.accounts = accounts;
    }
    record Decision(@NotNull @Pattern(regexp="Approved|Rejected") String status) {}
    record PublishedReview(String customerName, String companyName, String category, int rating, String title, String feedback) {}

    @GetMapping("/public/catalog")
    List<Catalog> catalog() { return db.catalog().list().stream().map(Row::data).filter(Catalog::active).toList(); }
    @GetMapping("/admin/catalog")
    List<Row<Catalog>> allCatalog() { return db.catalog().list(); }
    @PostMapping("/admin/catalog")
    Row<Catalog> addCatalog(@Valid @RequestBody Catalog item) { return db.catalog().add("", item, ""); }
    @PutMapping("/admin/catalog/{id}")
    Row<Catalog> editCatalog(@PathVariable UUID id, @Valid @RequestBody Catalog item) { return db.catalog().change(id, r -> r.data(item)); }

    @PostMapping("/public/vendors")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void apply(@Valid @RequestBody Vendor data) { db.vendors().add("", data, "Pending"); }
    @GetMapping("/admin/vendors")
    List<Row<Vendor>> vendors() { return db.vendors().list(); }
    @PutMapping("/admin/vendors/{id}")
    Row<Vendor> vendorDecision(@PathVariable UUID id, @Valid @RequestBody Decision d) { return db.vendors().change(id,r -> r.status(d.status())); }

    @PostMapping("/public/enquiries")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void enquire(@Valid @RequestBody Enquiry input) { db.enquiries().add("", input, "Open"); }
    @GetMapping("/admin/enquiries")
    List<Row<Enquiry>> enquiries() { return db.enquiries().list(); }
    @PutMapping("/admin/enquiries/{id}/close")
    Row<Enquiry> close(@PathVariable UUID id) { return db.enquiries().change(id, r -> r.status("Closed")); }

    @PostMapping("/customer/reviews")
    Row<Review> submitReview(Principal p, @Valid @RequestBody Feedback input) {
        var actor = accounts.profile(p.getName());
        var ticket = tickets.find(input.complaintId()).filter(t -> t.userId().equals(actor.id())).orElseThrow(this::missing);
        if (ticket.report() == null) throw new ResponseStatusException(HttpStatus.CONFLICT, "A service report is required");
        synchronized (db.reviews()) {
            if (db.reviews().list().stream().anyMatch(r -> r.data().feedback().complaintId().equals(ticket.id())))
                throw new ResponseStatusException(HttpStatus.CONFLICT, "This service already has a review");
            return db.reviews().add(actor.id(),new Review(actor.name(),actor.company(),ticket.category(),input),"Pending");
        }
    }
    @GetMapping("/public/reviews")
    List<PublishedReview> published() {
        return db.reviews().list().stream().filter(r -> r.status().equals("Approved")).map(Row::data)
            .map(r -> new PublishedReview(r.customerName(),r.companyName(),r.category(),r.feedback().rating(),r.feedback().title(),r.feedback().feedback())).toList();
    }
    @GetMapping("/admin/reviews")
    List<Row<Review>> reviews() { return db.reviews().list(); }
    @PutMapping("/admin/reviews/{id}")
    Row<Review> moderate(@PathVariable UUID id,@Valid @RequestBody Decision d) { return db.reviews().change(id,r -> r.status(d.status())); }

    @GetMapping("/customer/machines")
    List<Row<Machine>> machines(Principal p) { return owned(db.machines(),p); }
    @PostMapping("/customer/machines")
    Row<Machine> addMachine(Principal p,@Valid @RequestBody Machine m) { return db.machines().add(p.getName(),m,"Registered"); }
    @GetMapping("/customer/maintenance")
    List<Row<Maintenance>> maintenance(Principal p) { return owned(db.maintenance(),p); }
    @PostMapping("/customer/maintenance")
    Row<Maintenance> schedule(Principal p,@Valid @RequestBody Maintenance m) {
        if (machines(p).stream().noneMatch(r -> r.id().equals(m.machineId()))) throw missing();
        return db.maintenance().add(p.getName(),m,"Scheduled");
    }
    @PutMapping("/customer/maintenance/{id}/complete")
    Row<Maintenance> complete(Principal p,@PathVariable UUID id) {
        return db.maintenance().change(id,r -> { if (!r.owner().equals(p.getName())) throw missing(); return r.status("Completed"); });
    }
    private <T> List<Row<T>> owned(Table<T> table, Principal p) {
        return table.list().stream().filter(r -> r.owner().equals(p.getName())).toList();
    }
    private ResponseStatusException missing() { return new ResponseStatusException(HttpStatus.NOT_FOUND); }
}
