package com.vpe.backend;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
class PortalPages {
    @GetMapping({"/", "/login", "/register", "/about", "/services", "/industries", "/vendor-experience",
        "/service-charges", "/reviews", "/contact", "/customer/{page}", "/engineer/{page}", "/admin/dashboard"})
    String index() { return "forward:/index.html"; }
}
