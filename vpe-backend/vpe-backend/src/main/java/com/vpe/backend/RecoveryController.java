package com.vpe.backend;

import java.nio.charset.StandardCharsets;
import java.security.*;
import java.time.*;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.session.SessionRegistry;
import org.springframework.security.core.userdetails.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/recovery")
class RecoveryController {
    record Request(@Email @NotBlank @Size(max=254) String email) {}
    record Reset(@Email @NotBlank @Size(max=254) String email, @NotBlank @Size(max=100) String code,
                 @NotBlank @Size(min=12,max=64) String password) {}
    record Grant(byte[] digest, Instant issued) {}
    private final Map<String,Grant> grants = new ConcurrentHashMap<>();
    private final SecureRandom random = new SecureRandom();
    private final PortalAccounts accounts;
    private final PortalMessages mail;
    private final SessionRegistry sessions;
    RecoveryController(PortalAccounts accounts, PortalMessages mail, SessionRegistry sessions) {
        this.accounts = accounts; this.mail = mail; this.sessions = sessions;
    }
    private byte[] digest(String value) {
        try { return MessageDigest.getInstance("SHA-256").digest(value.getBytes(StandardCharsets.UTF_8)); }
        catch (NoSuchAlgorithmException e) { throw new IllegalStateException(e); }
    }
    @PostMapping @ResponseStatus(HttpStatus.NO_CONTENT)
    void request(@Valid @RequestBody Request request) {
        if (!mail.configured()) throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,"Configure the mail service for account recovery");
        String email = request.email().strip().toLowerCase(Locale.ROOT);
        try { accounts.profile(email); } catch (UsernameNotFoundException ignored) { return; }
        if (email.endsWith("@vpe.test")) return;
        byte[] bytes = new byte[32]; random.nextBytes(bytes);
        String code = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
        Grant grant = new Grant(digest(code),Instant.now());
        if (grants.compute(email,(key,old) -> old != null && old.issued().plusSeconds(60).isAfter(Instant.now()) ? old : grant) != grant) return;
        try { mail.send(email,"VPE password recovery","Your single-use code expires in 15 minutes.\n" + code); }
        catch (org.springframework.mail.MailException ex) { grants.remove(email,grant); }
    }
    @PostMapping("/reset") @ResponseStatus(HttpStatus.NO_CONTENT)
    void reset(@Valid @RequestBody Reset input) {
        String email = input.email().strip().toLowerCase(Locale.ROOT);
        Grant grant = grants.get(email);
        if (input.password().getBytes(StandardCharsets.UTF_8).length > 72 || grant == null ||
            grant.issued().plusSeconds(900).isBefore(Instant.now()) ||
            !MessageDigest.isEqual(grant.digest(),digest(input.code())) || !grants.remove(email,grant))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Invalid code or password");
        accounts.resetPassword(email,input.password());
        for (Object principal : sessions.getAllPrincipals())
            if (principal instanceof UserDetails user && user.getUsername().equals(email))
                sessions.getAllSessions(principal,false).forEach(s -> s.expireNow());
    }
}
