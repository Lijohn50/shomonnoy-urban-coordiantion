package com.somonnoy.controller;

import com.somonnoy.config.ApiException;
import com.somonnoy.config.UserPrincipal;
import com.somonnoy.model.CrossTenantAlert;
import com.somonnoy.model.Enums;
import com.somonnoy.repository.Repositories;
import com.somonnoy.service.AuditChainService;
import com.somonnoy.service.ImpactBusService;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/alerts")
public class AlertController {
    private final Repositories.AlertRepository alertRepo;
    private final ImpactBusService impactBusService;
    private final AuditChainService auditService;

    public AlertController(Repositories.AlertRepository alertRepo,
                           ImpactBusService impactBusService,
                           AuditChainService auditService) {
        this.alertRepo = alertRepo;
        this.impactBusService = impactBusService;
        this.auditService = auditService;
    }

    @GetMapping
    public List<CrossTenantAlert> listAlerts(@AuthenticationPrincipal UserPrincipal actor) {
        if (actor.role() == Enums.Role.CENTRAL_COORDINATOR || actor.role() == Enums.Role.AUDITOR) {
            return alertRepo.findAllByOrderByCreatedAtUtcDesc();
        }
        return alertRepo.findByTargetTenantIdOrderByCreatedAtUtcDesc(actor.tenantId());
    }

    @GetMapping("/unread-count")
    public Map<String, Long> unreadCount(@AuthenticationPrincipal UserPrincipal actor) {
        List<CrossTenantAlert> scope = (actor.role() == Enums.Role.CENTRAL_COORDINATOR || actor.role() == Enums.Role.AUDITOR)
                ? alertRepo.findAllByOrderByCreatedAtUtcDesc()
                : alertRepo.findByTargetTenantIdOrderByCreatedAtUtcDesc(actor.tenantId());
        long count = scope.stream().filter(a -> a.getStatus() == Enums.AlertStatus.PENDING).count();
        return Map.of("pendingCount", count);
    }

    @PatchMapping("/{id}/accept")
    @PreAuthorize("hasAnyRole('TENANT_ADMIN', 'FIELD_OP', 'CENTRAL_COORDINATOR')")
    public CrossTenantAlert accept(@AuthenticationPrincipal UserPrincipal actor, @PathVariable String id) {
        return impactBusService.acceptAlert(actor, id);
    }

    @PatchMapping("/{id}/resolve")
    @PreAuthorize("hasAnyRole('TENANT_ADMIN', 'CENTRAL_COORDINATOR')")
    public CrossTenantAlert resolve(@AuthenticationPrincipal UserPrincipal actor, @PathVariable String id) {
        CrossTenantAlert alert = alertRepo.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "ALERT_NOT_FOUND", "Alert not found"));
        if (!alert.getTargetTenantId().equals(actor.tenantId()) && actor.role() != Enums.Role.CENTRAL_COORDINATOR) {
            throw new ApiException(HttpStatus.FORBIDDEN, "CROSS_TENANT_FORBIDDEN", "Cannot resolve another tenant's alert");
        }
        alert.setStatus(Enums.AlertStatus.RESOLVED);
        CrossTenantAlert saved = alertRepo.save(alert);
        auditService.append(actor.tenantId(), actor.userId(), saved.getId(), "ALERT_RESOLVED", "zone=" + saved.getZoneId());
        return saved;
    }
}
