package com.somonnoy.controller;

import com.somonnoy.config.UserPrincipal;
import com.somonnoy.dto.Dtos;
import com.somonnoy.model.Zone;
import com.somonnoy.repository.Repositories;
import com.somonnoy.service.RoadDigService;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/zones")
public class ZoneController {
    private final Repositories.ZoneRepository zoneRepo;
    private final RoadDigService roadDigService;

    public ZoneController(Repositories.ZoneRepository zoneRepo, RoadDigService roadDigService) {
        this.zoneRepo = zoneRepo;
        this.roadDigService = roadDigService;
    }

    @GetMapping
    public List<Zone> listZones() {
        return zoneRepo.findAllByOrderByWardCodeAscZoneIdAsc();
    }

    @PostMapping("/{zoneId}/moratorium")
    @PreAuthorize("hasRole('CENTRAL_COORDINATOR')")
    public Zone setMoratorium(@AuthenticationPrincipal UserPrincipal actor,
                              @PathVariable String zoneId,
                              @Valid @RequestBody Dtos.MoratoriumRequest req) {
        return roadDigService.setMoratorium(actor, zoneId, req);
    }
}
