package com.vpe.backend;

import org.springframework.context.annotation.*;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.crypto.factory.PasswordEncoderFactories;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
class PortalSecurity {
    @Bean
    org.springframework.security.core.session.SessionRegistry sessions() {
        return new org.springframework.security.core.session.SessionRegistryImpl();
    }
    @Bean
    org.springframework.security.web.session.HttpSessionEventPublisher sessionEvents() {
        return new org.springframework.security.web.session.HttpSessionEventPublisher();
    }
    @Bean
    PasswordEncoder passwords() {
        return PasswordEncoderFactories.createDelegatingPasswordEncoder();
    }

    @Bean
    SecurityFilterChain portal(HttpSecurity http) {
        return http.authorizeHttpRequests(auth -> auth
                .requestMatchers(HttpMethod.GET, "/actuator/health", "/api/csrf").permitAll()
                .requestMatchers(HttpMethod.POST, "/api/accounts").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/public/catalog", "/api/public/reviews").permitAll()
                .requestMatchers(HttpMethod.POST, "/api/public/vendors", "/api/public/enquiries", "/api/recovery", "/api/recovery/reset").permitAll()
                .requestMatchers("/api/admin/**").hasRole("ADMIN")
                .requestMatchers("/api/customer/**").hasRole("USER")
                .requestMatchers(HttpMethod.POST, "/api/complaints").hasRole("USER")
                .requestMatchers(HttpMethod.PUT, "/api/complaints/*/schedule").hasRole("ADMIN")
                .requestMatchers(HttpMethod.PUT, "/api/complaints/*/report").hasRole("ENGINEER")
                .requestMatchers("/api/**").authenticated()
                .requestMatchers(HttpMethod.GET, "/", "/index.html", "/assets/**", "/images/**", "/favicon.svg", "/icons.svg",
                    "/about", "/services", "/industries", "/vendor-experience", "/service-charges", "/reviews", "/contact",
                    "/login", "/register", "/customer/**", "/admin/dashboard", "/engineer/**").permitAll()
                .anyRequest().denyAll())
            .sessionManagement(session -> session.maximumSessions(-1).sessionRegistry(sessions())
                .expiredSessionStrategy(event -> event.getResponse().setStatus(401)))
            .formLogin(login -> login.loginPage("/login").loginProcessingUrl("/api/login")
                .successHandler((req, res, auth) -> res.setStatus(204))
                .failureHandler((req, res, ex) -> res.setStatus(401)).permitAll())
            .logout(logout -> logout.logoutUrl("/api/logout")
                .logoutSuccessHandler((req, res, auth) -> res.setStatus(204)))
            .exceptionHandling(errors -> errors.authenticationEntryPoint(
                (req, res, ex) -> res.setStatus(401)))
            .build();
    }
}
