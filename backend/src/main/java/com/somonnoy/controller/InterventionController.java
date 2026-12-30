package com.somonnoy.controller;

import com.somonnoy.config.ApiException;
import com.somonnoy.config.UserPrincipal;
import com.somonnoy.dto.Dtos;
import com.somonnoy.model.Enums;
import com.somonnoy.model.Intervention;
import com.somonnoy.repository.Repositories;
import com.somonnoy.service.FieldAidService;
import com.somonnoy.service.ImpactBusService;
import com.somonnoy.service.RoadDigService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/interventions")
public class InterventionController {
    private final Repositories.InterventionRepository intRepo;
    private final RoadDigService roadDigService;
    private final FieldAidService fieldAidService;
    private final ImpactBusService impactBusService;
    private final com.somonnoy.service.AuditChainService auditService;

    public InterventionController(Repositories.InterventionRepository intRepo,
                                  RoadDigService roadDigService,
                                  FieldAidService fieldAidService,
                                  ImpactBusService impactBusService,
                                  com.somonnoy.service.AuditChainService auditService) {
        this.intRepo = intRepo;
        this.roadDigService = roadDigService;
        this.fieldAidService = fieldAidService;
        this.impactBusService = impactBusService;
        this.auditService = auditService;
    }

    @GetMapping
    public List<Intervention> list(@RequestParam(required = false) Enums.InterventionModule module) {
        return module == null
                ? intRepo.findAll()
                : intRepo.findByModuleOrderByCreatedAtUtcDesc(module);
    }

    @PostMapping("/dig")
    @PreAuthorize("hasAnyRole('TENANT_ADMIN', 'FIELD_OP', 'CENTRAL_COORDINATOR')")
    @ResponseStatus(HttpStatus.CREATED)
    public Intervention requestDig(@AuthenticationPrincipal UserPrincipal actor,
                                   @Valid @RequestBody Dtos.DigRequest req) {
        return roadDigService.requestDig(actor, req);
    }

    @PostMapping("/merge")
    @PreAuthorize("hasAnyRole('CENTRAL_COORDINATOR', 'TENANT_ADMIN')")
    public Dtos.MergeResponse merge(@AuthenticationPrincipal UserPrincipal actor,
                                    @Valid @RequestBody Dtos.MergeRequest req) {
        return roadDigService.mergeJointTrench(actor, req);
    }

    @PostMapping("/aid/campaign")
    @PreAuthorize("hasAnyRole('TENANT_ADMIN', 'CENTRAL_COORDINATOR')")
    @ResponseStatus(HttpStatus.CREATED)
    public Intervention createCampaign(@AuthenticationPrincipal UserPrincipal actor,
                                       @Valid @RequestBody Dtos.AidCampaignRequest req) {
        return fieldAidService.createCampaign(actor, req);
    }

    @PostMapping("/aid/claim")
    @PreAuthorize("hasAnyRole('TENANT_ADMIN', 'FIELD_OP', 'CENTRAL_COORDINATOR')")
    public Intervention claimAid(@AuthenticationPrincipal UserPrincipal actor,
                                 @Valid @RequestBody Dtos.AidClaimRequest req) {
        return fieldAidService.claimQuota(actor, req);
    }

    @PostMapping("/shutdown")
    @PreAuthorize("hasAnyRole('TENANT_ADMIN', 'CENTRAL_COORDINATOR')")
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, Object> publishShutdown(@AuthenticationPrincipal UserPrincipal actor,
                                               @Valid @RequestBody Dtos.ShutdownRequest req) {
        return impactBusService.publishShutdown(actor, req);
    }

    @PatchMapping("/{id}/complete")
    @PreAuthorize("hasAnyRole('TENANT_ADMIN', 'FIELD_OP', 'CENTRAL_COORDINATOR')")
    public Intervention markCompleted(@AuthenticationPrincipal UserPrincipal actor, @PathVariable String id) {
        Intervention item = intRepo.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Intervention not found"));
        if (!item.getTenantId().equals(actor.tenantId()) && actor.role() != Enums.Role.CENTRAL_COORDINATOR) {
            throw new ApiException(HttpStatus.FORBIDDEN, "CROSS_TENANT_FORBIDDEN",
                    "Cannot complete another tenant's intervention");
        }
        item.setStatus(Enums.InterventionStatus.COMPLETED);
        Intervention saved = intRepo.save(item);
        auditService.append(actor.tenantId(), actor.userId(), saved.getId(), "INTERVENTION_COMPLETED",
                "zone=" + saved.getZoneId() + " module=" + saved.getModule());
        return saved;
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('TENANT_ADMIN', 'CENTRAL_COORDINATOR')")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteDraft(@AuthenticationPrincipal UserPrincipal actor, @PathVariable String id) {
        Intervention item = intRepo.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Intervention not found"));
        if (!item.getTenantId().equals(actor.tenantId()) && actor.role() != Enums.Role.CENTRAL_COORDINATOR) {
            throw new ApiException(HttpStatus.FORBIDDEN, "CROSS_TENANT_FORBIDDEN",
                    "Cannot delete another tenant's intervention");
        }
        intRepo.delete(item);
    }
}
