package com.vpe.backend;

import java.security.Principal;
import java.time.Instant;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.event.EventListener;
import org.springframework.http.HttpStatus;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.*;
import org.springframework.stereotype.Service;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@Service
@EnableScheduling
class PortalMessages {
    record Notice(UUID id, String recipient, String text, Instant createdAt, boolean read) {}
    record Delivery(UUID id, String recipient, String text, String status, int attempts) {}
    private final Map<UUID,Notice> notices = new ConcurrentHashMap<>();
    private final Map<UUID,Delivery> outbox = new ConcurrentHashMap<>();
    private final ObjectProvider<JavaMailSender> transport;
    private final String from;
    private final String dispatch;
    private final java.nio.file.Path previewDirectory;
    PortalMessages(ObjectProvider<JavaMailSender> transport, @Value("${vpe.mail.from:}") String from,
                   @Value("${vpe.mail.dispatch:}") String dispatch,
                   @Value("${vpe.mail.preview-directory:}") String directory) {
        this.transport = transport; this.from = from; this.dispatch = dispatch;
        this.previewDirectory = directory.isBlank() ? null : java.nio.file.Path.of(directory);
    }
    boolean preview() { return transport.getIfAvailable() == null && previewDirectory != null; }
    boolean configured() { return preview() || transport.getIfAvailable() != null && !from.isBlank(); }
    void send(String address, String subject, String text) {
        if (preview()) {
            try {
                java.nio.file.Files.createDirectories(previewDirectory);
                java.nio.file.Files.writeString(previewDirectory.resolve(UUID.randomUUID()+".txt"),
                    "To: "+address+"\nSubject: "+subject+"\n\n"+text, java.nio.file.StandardOpenOption.CREATE_NEW);
                return;
            } catch (java.io.IOException ex) { throw new org.springframework.mail.MailSendException("Could not save local preview",ex); }
        }
        var message = new SimpleMailMessage();
        message.setFrom(from); message.setTo(address); message.setSubject(subject); message.setText(text);
        transport.getObject().send(message);
    }
    @EventListener
    void onTicket(ComplaintRepository.Complaint ticket) {
        var recipients = new HashSet<String>();
        recipients.add(ticket.userEmail()); recipients.add("admin@vpe.test");
        if (ticket.assignedEngineer() != null) recipients.add(ticket.assignedEngineer());
        String text = ticket.token() + " · " + ticket.status();
        for (String who : recipients) {
            var n = new Notice(UUID.randomUUID(), who, text, Instant.now(), false);
            notices.put(n.id(), n);
            String address = who.equals("admin@vpe.test") ? dispatch : who;
            if (!address.isBlank() && !address.endsWith("@vpe.test"))
                outbox.put(n.id(), new Delivery(n.id(), address, text, "Pending", 0));
        }
    }
    List<Notice> inbox(String email) {
        return notices.values().stream().filter(n -> n.recipient().equals(email)).sorted(Comparator.comparing(Notice::createdAt).reversed()).toList();
    }
    void read(UUID id,String email) {
        var n = notices.computeIfPresent(id,(key,old) -> {
            if (!old.recipient().equals(email)) throw new ResponseStatusException(HttpStatus.NOT_FOUND);
            return new Notice(id,email,old.text(),old.createdAt(),true);
        });
        if (n == null) throw new ResponseStatusException(HttpStatus.NOT_FOUND);
    }
    List<Delivery> deliveries() { return List.copyOf(outbox.values()); }
    void retry(UUID id) {
        var row = outbox.computeIfPresent(id,(key,old) -> old.status().equals("Failed")
            ? new Delivery(id,old.recipient(),old.text(),"Pending",0) : old);
        if (row == null) throw new ResponseStatusException(HttpStatus.NOT_FOUND);
    }
    @Scheduled(fixedDelayString="${vpe.mail.interval-ms:30000}")
    void deliver() {
        if (!configured()) return;
        for (UUID id : outbox.keySet()) {
            outbox.computeIfPresent(id,(key,old) -> {
                if (!old.status().equals("Pending")) return old;
                int attempts = old.attempts()+1;
                String status;
                try { send(old.recipient(),"VPE service request update",old.text()); status = preview() ? "Saved locally" : "Sent"; }
                catch (org.springframework.mail.MailException ex) { status = attempts >= 3 ? "Failed" : "Pending"; }
                return new Delivery(id,old.recipient(),old.text(),status,attempts);
            });
        }
    }
}

@RestController
@RequestMapping("/api")
class MessageController {
    private final PortalMessages mail;
    MessageController(PortalMessages mail) { this.mail = mail; }
    @GetMapping("/notifications")
    List<PortalMessages.Notice> notices(Principal p) { return mail.inbox(p.getName()); }
    @PutMapping("/notifications/{id}/read") @ResponseStatus(HttpStatus.NO_CONTENT)
    void read(Principal p,@PathVariable UUID id) { mail.read(id,p.getName()); }
    @GetMapping("/admin/outbox")
    List<PortalMessages.Delivery> deliveries() { return mail.deliveries(); }
    @PostMapping("/admin/outbox/{id}/retry") @ResponseStatus(HttpStatus.NO_CONTENT)
    void retry(@PathVariable UUID id) { mail.retry(id); }
}
