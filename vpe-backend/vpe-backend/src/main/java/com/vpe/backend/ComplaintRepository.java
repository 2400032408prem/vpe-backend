package com.vpe.backend;

import java.time.*;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.function.UnaryOperator;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Repository;

interface ComplaintRepository {
    record Report(LocalDate visitDate, String inspectionFindings, String workPerformed,
                  String toolsAndMaterials, String completionStatus, String engineerRemarks,
                  java.math.BigDecimal downtimeHours, java.math.BigDecimal labourHours,
                  java.math.BigDecimal serviceChargeInr) {}
    record Event(String status, Instant timestamp, String author, String remark) {}
    record Complaint(UUID id, String token, String userId, String userName, String userEmail, String companyName,
                     String title, String category, String description, String location, LocalDate problemStartDate,
                     String status, String assignedEngineer, LocalDate scheduledDate, Report report,
                     Instant createdAt, List<Event> remarksHistory) {
        Complaint transition(String status, String engineer, LocalDate date, Report report, String author, String remark) {
            var history = new ArrayList<>(remarksHistory);
            history.add(new Event(status, Instant.now(), author, remark));
            return new Complaint(id, token, userId, userName, userEmail, companyName, title, category, description,
                location, problemStartDate, status, engineer, date, report, createdAt, List.copyOf(history));
        }
        boolean visibleTo(PortalAccounts.ProfileData actor) {
            return actor.role().equals("admin") || userId.equals(actor.id()) || actor.email().equals(assignedEngineer);
        }
    }
    void insert(Complaint complaint);
    List<Complaint> visibleTo(PortalAccounts.ProfileData actor);
    Optional<Complaint> find(UUID id);
    Optional<Complaint> update(UUID id, UnaryOperator<Complaint> change);
}

@Repository
@Profile("local")
class LocalComplaints implements ComplaintRepository {
    private final org.springframework.context.ApplicationEventPublisher events;
    LocalComplaints(org.springframework.context.ApplicationEventPublisher events) { this.events = events; }
    private final Map<UUID, Complaint> records = new ConcurrentHashMap<>();

    public void insert(Complaint complaint) {
        if (records.putIfAbsent(complaint.id(), complaint) != null) throw new IllegalStateException("Duplicate ID");
        events.publishEvent(complaint);
    }
    public List<Complaint> visibleTo(PortalAccounts.ProfileData actor) {
        return records.values().stream().filter(c -> c.visibleTo(actor))
            .sorted(Comparator.comparing(Complaint::createdAt).reversed()).toList();
    }
    public Optional<Complaint> find(UUID id) { return Optional.ofNullable(records.get(id)); }
    public Optional<Complaint> update(UUID id, UnaryOperator<Complaint> change) {
        var result = Optional.ofNullable(records.computeIfPresent(id, (key, current) -> change.apply(current)));
        result.ifPresent(events::publishEvent);
        return result;
    }
}
