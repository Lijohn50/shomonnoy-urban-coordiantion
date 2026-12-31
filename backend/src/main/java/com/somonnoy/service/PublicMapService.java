package com.somonnoy.service;

import com.somonnoy.model.Enums;
import com.somonnoy.model.Zone;
import com.somonnoy.repository.Repositories;
import org.springframework.stereotype.Service;

import java.util.LinkedHashMap;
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
        List<Map<String, Object>> publicInterventions = intRepo.findAll().stream()
                .filter(i -> i.getStatus() != Enums.InterventionStatus.DRAFT)
                .map(i -> {
                    Map<String, Object> m = new LinkedHashMap<>();
                    m.put("id", i.getId());
                    m.put("zoneId", i.getZoneId());
                    m.put("module", i.getModule());
                    m.put("title", i.getTitle());
                    m.put("startDate", i.getStartDate());
                    m.put("endDate", i.getEndDate());
                    m.put("priority", i.getPriority());
                    m.put("status", i.getStatus());
                    m.put("jointGroupId", i.getJointGroupId() == null ? "" : i.getJointGroupId());
                    m.put("targetQty", i.getTargetQty() == null ? 0 : i.getTargetQty());
                    m.put("claimedQty", i.getClaimedQty() == null ? 0 : i.getClaimedQty());
                    return m;
                }).toList();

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
