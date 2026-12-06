package com.vpe.backend;

import java.time.Instant;
import java.time.LocalDate;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.function.UnaryOperator;
import jakarta.validation.constraints.*;
import org.springframework.context.annotation.Profile;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Repository;
import org.springframework.web.server.ResponseStatusException;

interface OperationsRepository {
    record Catalog(@NotBlank @Pattern(regexp="service|industry") String kind, @NotBlank @Size(max=160) String name,
        @NotBlank @Size(max=3000) String description, @Size(max=500) String locations,
        @Size(max=240) String contactInfo, @Size(max=160) String charges, boolean active) {}
    record Vendor(@NotBlank @Size(max=160) String vendorName, @NotBlank @Size(max=160) String category,
        @NotBlank @Size(max=160) String contactPerson, @NotBlank @Email @Size(max=254) String email,
        @NotBlank @Size(max=32) String phone, @NotBlank @Size(max=240) String location) {}
    record Enquiry(@NotBlank @Size(max=160) String name, @NotBlank @Size(max=160) String company,
        @Size(max=160) String industry, @NotBlank @Size(max=32) String mobile, @NotBlank @Email @Size(max=254) String email,
        @Size(max=240) String location, @NotBlank @Size(max=160) String enquiryType, @NotBlank @Size(max=5000) String message) {}
    record Feedback(@NotNull UUID complaintId, @Min(1) @Max(5) int rating,
        @NotBlank @Size(max=160) String title, @NotBlank @Size(max=3000) String feedback) {}
    record Review(String customerName, String companyName, String category, Feedback feedback) {}
    record Machine(@NotBlank @Size(max=160) String name, @NotBlank @Size(max=160) String model,
        @NotBlank @Size(max=160) String serialNo, @NotBlank @Size(max=160) String category) {}
    record Maintenance(@NotNull UUID machineId, @NotBlank @Size(max=240) String task, @NotNull LocalDate dueDate) {}
    record Row<T>(UUID id, String owner, T data, String status, Instant createdAt) {
        Row<T> status(String value) { return new Row<>(id, owner, data, value, createdAt); }
        Row<T> data(T value) { return new Row<>(id, owner, value, status, createdAt); }
    }
    interface Table<T> {
        Row<T> add(String owner, T data, String status);
        List<Row<T>> list();
        Row<T> change(UUID id, UnaryOperator<Row<T>> change);
    }
    Table<Catalog> catalog();
    Table<Vendor> vendors();
    Table<Enquiry> enquiries();
    Table<Review> reviews();
    Table<Machine> machines();
    Table<Maintenance> maintenance();
}

@Repository
@Profile("local")
class LocalOperations implements OperationsRepository {
    private static class MemoryTable<T> implements Table<T> {
        private final Map<UUID,Row<T>> rows = new ConcurrentHashMap<>();
        public Row<T> add(String owner, T data, String status) {
            var row = new Row<>(UUID.randomUUID(), owner, data, status, Instant.now());
            rows.put(row.id(), row);
            return row;
        }
        public List<Row<T>> list() {
            return rows.values().stream().sorted(Comparator.comparing(Row<T>::createdAt).reversed()).toList();
        }
        public Row<T> change(UUID id, UnaryOperator<Row<T>> change) {
            var result = rows.computeIfPresent(id, (key, value) -> change.apply(value));
            if (result == null) throw new ResponseStatusException(HttpStatus.NOT_FOUND);
            return result;
        }
    }
    private final Table<Catalog> catalog = new MemoryTable<>();
    private final Table<Vendor> vendors = new MemoryTable<>();
    private final Table<Enquiry> enquiries = new MemoryTable<>();
    private final Table<Review> reviews = new MemoryTable<>();
    private final Table<Machine> machines = new MemoryTable<>();
    private final Table<Maintenance> maintenance = new MemoryTable<>();
    LocalOperations(tools.jackson.databind.ObjectMapper mapper) throws java.io.IOException {
        try (var input = new org.springframework.core.io.ClassPathResource("local-catalog.json").getInputStream()) {
            for (Catalog entry : mapper.readValue(input,Catalog[].class)) catalog.add("",entry,"");
        }
    }
    public Table<Catalog> catalog() { return catalog; }
    public Table<Vendor> vendors() { return vendors; }
    public Table<Enquiry> enquiries() { return enquiries; }
    public Table<Review> reviews() { return reviews; }
    public Table<Machine> machines() { return machines; }
    public Table<Maintenance> maintenance() { return maintenance; }
}
