package com.vpe.backend;

import java.io.IOException;
import java.time.Instant;
import java.util.*;
import jakarta.servlet.*;
import jakarta.servlet.http.*;
import org.springframework.stereotype.Component;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.web.filter.OncePerRequestFilter;

@Component
@Order(Ordered.HIGHEST_PRECEDENCE + 10)
class PublicRequestLimit extends OncePerRequestFilter {
    private static final Set<String> PATHS = Set.of("/api/login","/api/accounts","/api/recovery","/api/recovery/reset",
        "/api/public/vendors","/api/public/enquiries");
    private final Map<String,Integer> counts = new HashMap<>();
    private long minute;
    private synchronized boolean allowed(String key) {
        long now = Instant.now().getEpochSecond()/60;
        if (minute != now) { minute=now; counts.clear(); }
        if (!counts.containsKey(key) && counts.size() >= 10000) return false;
        int used = counts.getOrDefault(key,0);
        if (used >= 30) return false;
        counts.put(key,used+1); return true;
    }
    @Override protected void doFilterInternal(HttpServletRequest req,HttpServletResponse res,FilterChain chain)
            throws ServletException, IOException {
        if (req.getMethod().equals("POST") && PATHS.contains(req.getServletPath()) && !allowed(req.getRemoteAddr()+req.getServletPath())) {
            res.setHeader("Retry-After","60"); res.sendError(429); return;
        }
        chain.doFilter(req,res);
    }
}
