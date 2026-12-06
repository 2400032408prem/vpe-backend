package com.vpe.backend;

import java.util.Locale;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.context.annotation.Profile;
import org.springframework.core.env.Environment;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.userdetails.*;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.stereotype.Repository;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

interface PortalAccounts extends UserDetailsService {
    record ProfileData(String id, String name, String email, String phone, String company, String location, String role) {}
    void register(ProfileData profile, String password);
    ProfileData profile(String email);
    ProfileData update(String email, AccountController.Edit input);
    void resetPassword(String email, String password);
    java.util.List<ProfileData> profiles();
}

@Repository
@Profile("local")
class LocalAccounts implements PortalAccounts {
    private record Account(ProfileData profile, UserDetails credentials) {}
    private final ConcurrentHashMap<String, Account> accounts = new ConcurrentHashMap<>();
    private final PasswordEncoder passwords;

    LocalAccounts(PasswordEncoder passwords, Environment env) {
        this.passwords = passwords;
        for (String role : new String[]{"admin", "engineer"}) {
            String password = env.getProperty("vpe.local." + role + "-password");
            if (password != null && !password.isBlank()) {
                register(new ProfileData(UUID.randomUUID().toString(), role, role + "@vpe.test",
                    "", "VPE", "", role), password);
            }
        }
    }

    public void register(ProfileData profile, String password) {
        UserDetails user = User.withUsername(profile.email()).password(passwords.encode(password))
            .roles(profile.role().toUpperCase(Locale.ROOT)).build();
        if (accounts.putIfAbsent(profile.email(), new Account(profile, user)) != null)
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email already registered");
    }

    private Account find(String email) {
        Account account = accounts.get(email.toLowerCase(Locale.ROOT));
        if (account == null) throw new UsernameNotFoundException("Unknown account");
        return account;
    }

    public ProfileData profile(String email) { return find(email).profile(); }
    public java.util.List<ProfileData> profiles() {
        return accounts.values().stream().map(Account::profile).sorted(java.util.Comparator.comparing(ProfileData::email)).toList();
    }
    public ProfileData update(String email, AccountController.Edit input) {
        return accounts.computeIfPresent(email, (key, old) -> {
            var p = old.profile();
            return new Account(new ProfileData(p.id(), input.name(), p.email(), input.phone(),
                input.company(), input.location(), p.role()), old.credentials());
        }).profile();
    }
    public void resetPassword(String email, String password) {
        accounts.computeIfPresent(email, (key, old) -> new Account(old.profile(),
            User.withUserDetails(old.credentials()).password(passwords.encode(password)).build()));
    }
    public UserDetails loadUserByUsername(String email) {
        // Spring erases credentials on the authenticated principal after a successful login.
        return User.withUserDetails(find(email).credentials()).build();
    }
}

@RestController
@RequestMapping("/api")
class AccountController {
    record Registration(@NotBlank @Size(max=120) String name, @NotBlank @Email @Size(max=254) String email,
        @NotBlank @Size(min=12, max=64) String password, @Size(max=32) String phone,
        @Size(max=160) String company, @Size(max=240) String location) {}

    private final PortalAccounts accounts;
    @GetMapping("/admin/accounts")
    java.util.List<PortalAccounts.ProfileData> profiles() { return accounts.profiles(); }
    record Engineer(@NotBlank @Size(max=120) String name,@NotBlank @Email @Size(max=254) String email) {}
    @PostMapping("/admin/engineers") @ResponseStatus(HttpStatus.CREATED)
    PortalAccounts.ProfileData engineer(@Valid @RequestBody Engineer input) {
        String email=input.email().trim().toLowerCase(Locale.ROOT);
        if (email.endsWith("@vpe.test")) throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        var profile=new PortalAccounts.ProfileData(UUID.randomUUID().toString(),input.name(),email,"","VPE","","engineer");
        accounts.register(profile,UUID.randomUUID().toString()+UUID.randomUUID());
        return profile;
    }
    record Edit(@NotBlank @Size(max=120) String name, @Size(max=32) String phone,
        @Size(max=160) String company, @Size(max=240) String location) {}
    @PutMapping("/me")
    PortalAccounts.ProfileData update(java.security.Principal p, @Valid @RequestBody Edit input) {
        return accounts.update(p.getName(), input);
    }
    AccountController(PortalAccounts accounts) { this.accounts = accounts; }

    @GetMapping("/csrf")
    CsrfToken csrf(CsrfToken token) { return token; }

    @PostMapping("/accounts")
    @ResponseStatus(HttpStatus.CREATED)
    PortalAccounts.ProfileData register(@Valid @RequestBody Registration input) {
        String email = input.email().strip().toLowerCase(Locale.ROOT);
        if (email.endsWith("@vpe.test") || input.password().getBytes(java.nio.charset.StandardCharsets.UTF_8).length > 72)
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Reserved email or password exceeds 72 bytes");
        var profile = new PortalAccounts.ProfileData(UUID.randomUUID().toString(), input.name(), email,
            input.phone(), input.company(), input.location(), "user");
        accounts.register(profile, input.password());
        return profile;
    }

    @GetMapping("/me")
    PortalAccounts.ProfileData me(java.security.Principal principal) { return accounts.profile(principal.getName()); }
}
