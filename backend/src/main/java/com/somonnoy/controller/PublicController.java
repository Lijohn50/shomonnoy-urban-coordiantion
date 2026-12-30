package com.somonnoy.controller;

import com.somonnoy.service.PublicMapService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/public")
public class PublicController {
    private final PublicMapService publicMapService;

    public PublicController(PublicMapService publicMapService) {
        this.publicMapService = publicMapService;
    }

    @GetMapping("/map")
    public Map<String, Object> publicMap() {
        return publicMapService.getPublicSnapshot();
    }
}
