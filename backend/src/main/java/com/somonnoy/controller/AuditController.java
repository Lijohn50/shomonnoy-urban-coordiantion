package com.somonnoy.controller;

import com.somonnoy.dto.Dtos;
import com.somonnoy.model.AuditEvent;
import com.somonnoy.repository.Repositories;
import com.somonnoy.service.AuditChainService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/audit")
public class AuditController {
    private final Repositories.AuditEventRepository auditRepo;
    private final AuditChainService auditService;

    public AuditController(Repositories.AuditEventRepository auditRepo, AuditChainService auditService) {
        this.auditRepo = auditRepo;
        this.auditService = auditService;
    }

    @GetMapping("/events")
    @PreAuthorize("hasAnyRole('AUDITOR', 'CENTRAL_COORDINATOR', 'TENANT_ADMIN')")
    public List<AuditEvent> events() {
        return auditRepo.findAllByOrderBySeqNumAsc();
    }

    @GetMapping("/verify")
    public Dtos.AuditVerifyResponse verify() {
        return auditService.verifyChain();
    }

    @PostMapping("/simulate-tamper/{eventId}")
    @PreAuthorize("hasAnyRole('AUDITOR', 'CENTRAL_COORDINATOR', 'TENANT_ADMIN')")
    public Dtos.AuditVerifyResponse simulateTamper(@PathVariable String eventId) {
        return auditService.simulateTamper(eventId);
    }

    @GetMapping("/export")
    @PreAuthorize("hasAnyRole('AUDITOR', 'CENTRAL_COORDINATOR')")
    public Map<String, Object> export() {
        return Map.of(
                "schema", "SOMONNOY_AUDIT_EXPORT_V1",
                "dataDisclosure", "SYNTHETIC_DEMO_DATA",
                "integrity", auditService.verifyChain(),
                "events", auditRepo.findAllByOrderBySeqNumAsc()
        );
    }

    @GetMapping(value = "/export/csv", produces = "text/csv")
    @PreAuthorize("hasAnyRole('AUDITOR', 'CENTRAL_COORDINATOR', 'TENANT_ADMIN')")
    public org.springframework.http.ResponseEntity<String> exportCsv() {
        return org.springframework.http.ResponseEntity.ok()
                .header(org.springframework.http.HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"somonnoy-audit-chain.csv\"")
                .contentType(org.springframework.http.MediaType.parseMediaType("text/csv"))
                .body(auditService.exportCsv());
    }
}
