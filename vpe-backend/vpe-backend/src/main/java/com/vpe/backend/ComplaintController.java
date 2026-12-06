package com.vpe.backend;

import java.security.Principal;
import java.time.*;
import java.util.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import com.vpe.backend.ComplaintRepository.*;

@RestController
@RequestMapping("/api/complaints")
class ComplaintController {
    record Submission(@NotBlank @Size(max=160) String title, @NotBlank @Size(max=100) String category,
        @NotBlank @Size(max=5000) String description, @NotBlank @Size(max=240) String location,
        @PastOrPresent LocalDate problemStartDate) {}
    record Dispatch(@NotBlank @Email String assignedEngineer, @NotNull @FutureOrPresent LocalDate scheduledDate) {}
    record StatusChange(@NotBlank String status, @NotBlank @Size(max=1000) String remark) {}
    record Visit(@NotNull @PastOrPresent LocalDate visitDate, @NotBlank @Size(max=5000) String inspectionFindings,
        @NotBlank @Size(max=5000) String workPerformed, @Size(max=2000) String toolsAndMaterials,
        @NotNull @Pattern(regexp="Fully Operational|Requires Follow-up|Under Observation|Decommissioned") String completionStatus,
        @Size(max=2000) String engineerRemarks,
        @PositiveOrZero @Digits(integer=6,fraction=2) java.math.BigDecimal downtimeHours,
        @PositiveOrZero @Digits(integer=6,fraction=2) java.math.BigDecimal labourHours,
        @PositiveOrZero @Digits(integer=9,fraction=2) java.math.BigDecimal serviceChargeInr) {}

    private final ComplaintRepository store;
    private final PortalAccounts accounts;
    ComplaintController(ComplaintRepository store, PortalAccounts accounts) { this.store = store; this.accounts = accounts; }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    Complaint submit(Principal principal, @Valid @RequestBody Submission input) {
        var user = accounts.profile(principal.getName());
        UUID id = UUID.randomUUID();
        Instant now = Instant.now();
        var complaint = new Complaint(id, "VPE-SR-" + id, user.id(), user.name(), user.email(), user.company(),
            input.title(), input.category(), input.description(), input.location(), input.problemStartDate(),
            "Submitted", null, null, null, now, List.of(new Event("Submitted", now, user.email(), "")));
        store.insert(complaint);
        return complaint;
    }

    @GetMapping
    List<Complaint> list(Principal principal) { return store.visibleTo(accounts.profile(principal.getName())); }

    @GetMapping("/{id}")
    Complaint get(@PathVariable UUID id, Principal principal) {
        return store.find(id).filter(c -> c.visibleTo(accounts.profile(principal.getName()))).orElseThrow(this::missing);
    }

    @PutMapping("/{id}/schedule")
    Complaint schedule(@PathVariable UUID id, Principal principal, @Valid @RequestBody Dispatch input) {
        PortalAccounts.ProfileData engineer;
        try { engineer = accounts.profile(input.assignedEngineer()); }
        catch (UsernameNotFoundException e) { throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unknown engineer"); }
        if (!engineer.role().equals("engineer")) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Engineer required");
        return store.update(id, c -> {
            if (!Set.of("Submitted", "Under Review", "Scheduled").contains(c.status())) throw conflict();
            return c.transition("Scheduled", engineer.email(), input.scheduledDate(), null, principal.getName(), "");
        }).orElseThrow(this::missing);
    }

    @PutMapping("/{id}/status")
    Complaint status(@PathVariable UUID id, Principal principal, @Valid @RequestBody StatusChange input) {
        var actor = accounts.profile(principal.getName());
        return store.update(id, c -> {
            if (!c.visibleTo(actor)) throw missing();
            String requiredRole = switch (input.status()) {
                case "Under Review", "Resolved" -> "admin";
                case "In Progress" -> "engineer";
                default -> throw conflict();
            };
            if (!actor.role().equals(requiredRole)) throw new ResponseStatusException(HttpStatus.FORBIDDEN);
            String previous = switch (input.status()) {
                case "Under Review" -> "Submitted";
                case "In Progress" -> "Scheduled";
                default -> "Completed";
            };
            if (!c.status().equals(previous)) throw conflict();
            return c.transition(input.status(), c.assignedEngineer(), c.scheduledDate(), c.report(), actor.email(), input.remark());
        }).orElseThrow(this::missing);
    }

    @PutMapping("/{id}/report")
    Complaint report(@PathVariable UUID id, Principal principal, @Valid @RequestBody Visit input) {
        return store.update(id, c -> {
            if (!principal.getName().equals(c.assignedEngineer())) throw missing();
            if (!c.status().equals("In Progress")) throw conflict();
            Report report = new Report(input.visitDate(), input.inspectionFindings(), input.workPerformed(),
                input.toolsAndMaterials(), input.completionStatus(), input.engineerRemarks(),
                input.downtimeHours(), input.labourHours(), input.serviceChargeInr());
            return c.transition("Completed", c.assignedEngineer(), c.scheduledDate(), report, principal.getName(), "");
        }).orElseThrow(this::missing);
    }

    private ResponseStatusException missing() { return new ResponseStatusException(HttpStatus.NOT_FOUND); }
    private ResponseStatusException conflict() { return new ResponseStatusException(HttpStatus.CONFLICT, "Invalid status transition"); }
}
