package com.somonnoy.service;

import com.somonnoy.config.ApiException;
import com.somonnoy.config.UserPrincipal;
import com.somonnoy.dto.Dtos;
import com.somonnoy.model.CrossTenantAlert;
import com.somonnoy.model.Enums;
import com.somonnoy.model.Intervention;
import com.somonnoy.model.Tenant;
import com.somonnoy.repository.Repositories;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

@Service
public class ImpactBusService {
    private final Repositories.ZoneRepository zoneRepo;
    private final Repositories.InterventionRepository intRepo;
    private final Repositories.TenantRepository tenantRepo;
    private final Repositories.AlertRepository alertRepo;
    private final AuditChainService auditService;

    public ImpactBusService(Repositories.ZoneRepository zoneRepo,
                            Repositories.InterventionRepository intRepo,
                            Repositories.TenantRepository tenantRepo,
                            Repositories.AlertRepository alertRepo,
                            AuditChainService auditService) {
        this.zoneRepo = zoneRepo;
        this.intRepo = intRepo;
        this.tenantRepo = tenantRepo;
        this.alertRepo = alertRepo;
        this.auditService = auditService;
    }

    @Transactional
    public Map<String, Object> publishShutdown(UserPrincipal actor, Dtos.ShutdownRequest req) {
        if (!zoneRepo.existsById(req.zoneId())) {
            throw new ApiException(HttpStatus.NOT_FOUND, "ZONE_NOT_FOUND", "Zone not found");
        }
        Intervention shutdown = new Intervention();
        shutdown.setId("OUT-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        shutdown.setTenantId(actor.tenantId());
        shutdown.setModule(Enums.InterventionModule.UTILITY_SHUTDOWN);
        shutdown.setZoneId(req.zoneId());
        shutdown.setTitle(req.title());
        shutdown.setDescription(req.description());
        shutdown.setStartDate(req.startDate());
        shutdown.setEndDate(req.endDate());
        shutdown.setPriority(req.priority());
        shutdown.setStatus(Enums.InterventionStatus.ACTIVE);
        Intervention saved = intRepo.save(shutdown);

        List<Tenant> ngoTenants = tenantRepo.findByType(Enums.TenantType.NGO);
        List<CrossTenantAlert> createdAlerts = new ArrayList<>();
        for (Tenant ngo : ngoTenants) {
            CrossTenantAlert alert = new CrossTenantAlert();
            alert.setId("ALT-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
            alert.setSourceInterventionId(saved.getId());
            alert.setTargetTenantId(ngo.getId());
            alert.setZoneId(req.zoneId());
            alert.setAlertType(req.priority() == Enums.Priority.EMERGENCY ? "EMERGENCY_OUTAGE" : "SCHEDULED_OUTAGE");
            alert.setMessage(req.title() + " (" + req.startDate() + " to " + req.endDate()
                    + ") affects " + req.zoneId() + ". Prepare emergency support.");
            alert.setStatus(Enums.AlertStatus.PENDING);
            createdAlerts.add(alertRepo.save(alert));
        }

        auditService.append(actor.tenantId(), actor.userId(), saved.getId(), "SHUTDOWN_PUBLISHED",
                "zone=" + req.zoneId() + " alertsDispatched=" + createdAlerts.size());

        return Map.of("shutdown", saved, "alertsDispatched", createdAlerts.size(), "alerts", createdAlerts);
    }

    @Transactional
    public CrossTenantAlert acceptAlert(UserPrincipal actor, String alertId) {
        CrossTenantAlert alert = alertRepo.findById(alertId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "ALERT_NOT_FOUND", "Alert not found"));

        if (!alert.getTargetTenantId().equals(actor.tenantId())
                && actor.role() != Enums.Role.CENTRAL_COORDINATOR) {
            throw new ApiException(HttpStatus.FORBIDDEN, "CROSS_TENANT_FORBIDDEN",
                    "Cannot accept an alert belonging to another tenant");
        }

        alert.setStatus(Enums.AlertStatus.ACCEPTED);
        alert.setAcceptedByUserId(actor.userId());
        CrossTenantAlert saved = alertRepo.save(alert);

        auditService.append(actor.tenantId(), actor.userId(), saved.getId(), "ALERT_ACCEPTED",
                "zone=" + saved.getZoneId() + " source=" + saved.getSourceInterventionId());
        return saved;
    }
}
