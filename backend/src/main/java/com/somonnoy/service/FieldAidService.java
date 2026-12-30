package com.somonnoy.service;

import com.somonnoy.config.ApiException;
import com.somonnoy.config.UserPrincipal;
import com.somonnoy.dto.Dtos;
import com.somonnoy.model.Enums;
import com.somonnoy.model.Intervention;
import com.somonnoy.repository.Repositories;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

@Service
public class FieldAidService {
    private final Repositories.InterventionRepository intRepo;
    private final Repositories.ZoneRepository zoneRepo;
    private final AuditChainService auditService;

    public FieldAidService(Repositories.InterventionRepository intRepo,
                           Repositories.ZoneRepository zoneRepo,
                           AuditChainService auditService) {
        this.intRepo = intRepo;
        this.zoneRepo = zoneRepo;
        this.auditService = auditService;
    }

    @Transactional
    public Intervention createCampaign(UserPrincipal actor, Dtos.AidCampaignRequest req) {
        if (!zoneRepo.existsById(req.zoneId())) {
            throw new ApiException(HttpStatus.NOT_FOUND, "ZONE_NOT_FOUND", "Zone not found");
        }
        Intervention camp = new Intervention();
        camp.setId("AID-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        camp.setTenantId(actor.tenantId());
        camp.setModule(Enums.InterventionModule.NGO_CAMPAIGN);
        camp.setZoneId(req.zoneId());
        camp.setTitle(req.title());
        camp.setStartDate(req.startDate());
        camp.setEndDate(req.endDate());
        camp.setTargetQty(req.targetQty());
        camp.setClaimedQty(0);
        camp.setPriority(Enums.Priority.ROUTINE);
        camp.setStatus(Enums.InterventionStatus.ACTIVE);
        Intervention saved = intRepo.save(camp);
        auditService.append(actor.tenantId(), actor.userId(), saved.getId(), "AID_CAMPAIGN_CREATED",
                "zone=" + req.zoneId() + " targetQty=" + req.targetQty());
        return saved;
    }

    @Transactional
    public Intervention claimQuota(UserPrincipal actor, Dtos.AidClaimRequest req) {
        Intervention camp = intRepo.findById(req.interventionId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "CAMPAIGN_NOT_FOUND", "Campaign not found"));
        if (camp.getModule() != Enums.InterventionModule.NGO_CAMPAIGN || camp.getTargetQty() == null) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "NOT_AID_CAMPAIGN", "Target is not an NGO aid campaign");
        }

        int current = camp.getClaimedQty() == null ? 0 : camp.getClaimedQty();
        int target = camp.getTargetQty();
        if (current + req.requestedQty() > target) {
            Map<String, Object> details = new HashMap<>();
            details.put("campaignId", camp.getId());
            details.put("claimedQty", current);
            details.put("targetQty", target);
            details.put("remainingQty", Math.max(0, target - current));

            findLowestCoveredCampaign(camp.getId()).ifPresent(alt -> {
                double pct = alt.getTargetQty() == 0 ? 0 : (100.0 * alt.getClaimedQty() / alt.getTargetQty());
                details.put("suggestedCampaignId", alt.getId());
                details.put("suggestedZoneId", alt.getZoneId());
                details.put("suggestedTitle", alt.getTitle());
                details.put("suggestedCoveragePct", Math.round(pct));
            });

            throw new ApiException(HttpStatus.CONFLICT, "OVER_COVERAGE_BLOCK",
                    "Claim exceeds remaining ward target (" + (target - current) + " left). Redirect surplus to a gap ward.",
                    details);
        }

        camp.setClaimedQty(current + req.requestedQty());
        if (camp.getClaimedQty() >= target) {
            camp.setStatus(Enums.InterventionStatus.COMPLETED);
        }
        Intervention saved = intRepo.save(camp);
        auditService.append(actor.tenantId(), actor.userId(), saved.getId(), "AID_QUOTA_CLAIMED",
                "added=" + req.requestedQty() + " total=" + saved.getClaimedQty() + "/" + target);
        return saved;
    }

    private Optional<Intervention> findLowestCoveredCampaign(String excludeId) {
        return intRepo.findByModuleOrderByCreatedAtUtcDesc(Enums.InterventionModule.NGO_CAMPAIGN).stream()
                .filter(c -> !c.getId().equals(excludeId) && c.getTargetQty() != null && c.getTargetQty() > 0)
                .min(Comparator.comparingDouble(c -> (double) (c.getClaimedQty() == null ? 0 : c.getClaimedQty()) / c.getTargetQty()));
    }
}
