package com.vpe.backend;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.security.Principal;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/complaints/{ticketId}/files")
class AttachmentController {
    record FileInfo(UUID id,String name,long size) {}
    private record Stored(UUID ticketId,FileInfo info,byte[] bytes) {}
    private final Map<UUID,Stored> files = new ConcurrentHashMap<>();
    private long totalBytes;
    private final ComplaintRepository tickets;
    private final PortalAccounts accounts;
    AttachmentController(ComplaintRepository tickets,PortalAccounts accounts) { this.tickets=tickets; this.accounts=accounts; }

    private ComplaintRepository.Complaint visible(UUID id,Principal principal) {
        return tickets.find(id).filter(t -> t.visibleTo(accounts.profile(principal.getName())))
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    }
    @GetMapping
    List<FileInfo> list(@PathVariable UUID ticketId,Principal p) {
        visible(ticketId,p);
        return files.values().stream().filter(f -> f.ticketId().equals(ticketId)).map(Stored::info).toList();
    }
    @PostMapping @ResponseStatus(HttpStatus.CREATED)
    synchronized FileInfo upload(@PathVariable UUID ticketId,Principal p,@RequestParam MultipartFile file) throws IOException {
        var ticket = visible(ticketId,p);
        if (!ticket.userEmail().equals(p.getName()) && !p.getName().equals(ticket.assignedEngineer()))
            throw new ResponseStatusException(HttpStatus.FORBIDDEN);
        if (file.isEmpty() || file.getSize() > 5*1024*1024)
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Choose a file up to 5 MiB");
        if (files.values().stream().filter(f -> f.ticketId().equals(ticketId)).count() >= 8 || totalBytes + file.getSize() > 64*1024*1024)
            throw new ResponseStatusException(HttpStatus.CONFLICT,"Attachment storage limit reached");
        String name = Objects.toString(file.getOriginalFilename(),"attachment").replaceAll("[^\\p{L}\\p{N}._ -]","_");
        name = name.substring(0,Math.min(name.length(),120));
        var info = new FileInfo(UUID.randomUUID(),name.isBlank() ? "attachment" : name,file.getSize());
        files.put(info.id(),new Stored(ticketId,info,file.getBytes())); totalBytes += file.getSize();
        return info;
    }
    @GetMapping("/{id}")
    ResponseEntity<byte[]> download(@PathVariable UUID ticketId,@PathVariable UUID id,Principal p) {
        visible(ticketId,p);
        Stored file = files.get(id);
        if (file == null || !file.ticketId().equals(ticketId)) throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        return ResponseEntity.ok().contentType(MediaType.APPLICATION_OCTET_STREAM)
            .header(HttpHeaders.CONTENT_DISPOSITION,ContentDisposition.attachment().filename(file.info().name(),StandardCharsets.UTF_8).build().toString())
            .cacheControl(CacheControl.noStore()).body(file.bytes());
    }
}
