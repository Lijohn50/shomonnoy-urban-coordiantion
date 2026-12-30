package com.somonnoy.service;

import com.somonnoy.model.Enums;
import com.somonnoy.model.Zone;
import com.somonnoy.repository.Repositories;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;

@Service
public class PublicMapService {
    private final Repositories.ZoneRepository zoneRepo;
    private final Repositories.InterventionRepository intRepo;

    public PublicMapService(Repositories.ZoneRepository zoneRepo,
                            Repositories.InterventionRepository intRepo) {
        this.zoneRepo = zoneRepo;
        this.intRepo = intRepo;
    }

    public Map<String, Object> getPublicSnapshot() {
        List<Zone> zones = zoneRepo.findAllByOrderByWardCodeAscZoneIdAsc();
        var publicInterventions = intRepo.findAll().stream()
                .filter(i -> i.getStatus() != Enums.InterventionStatus.DRAFT)
                .map(i -> Map.of(
                        "id", i.getId(),
                        "zoneId", i.getZoneId(),
                        "module", i.getModule(),
                        "title", i.getTitle(),
                        "startDate", i.getStartDate(),
                        "endDate", i.getEndDate(),
                        "priority", i.getPriority(),
                        "status", i.getStatus(),
                        "jointGroupId", i.getJointGroupId() == null ? "" : i.getJointGroupId(),
                        "targetQty", i.getTargetQty() == null ? 0 : i.getTargetQty(),
                        "claimedQty", i.getClaimedQty() == null ? 0 : i.getClaimedQty()
                )).toList();

        return Map.of(
                "dataDisclosure", "SYNTHETIC_DEMO_DATA",
                "zones", zones,
                "interventions", publicInterventions,
                "complaintPortals", List.of(
                        Map.of("name", "Amar Dhaka (DNCC)", "url", "https://dncc.gov.bd/"),
                        Map.of("name", "National Helpline 333", "url", "https://a2i.gov.bd/"),
                        Map.of("name", "GRS Portal", "url", "https://grs.gov.bd/")
                )
        );
    }
}
