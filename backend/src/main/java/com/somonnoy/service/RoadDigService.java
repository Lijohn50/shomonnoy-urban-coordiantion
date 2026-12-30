package com.somonnoy.service;

import com.somonnoy.config.ApiException;
import com.somonnoy.config.UserPrincipal;
import com.somonnoy.dto.Dtos;
import com.somonnoy.model.Enums;
import com.somonnoy.model.Intervention;
import com.somonnoy.model.Zone;
import com.somonnoy.repository.Repositories;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.*;

@Service
public class RoadDigService {
    private final Repositories.ZoneRepository zoneRepo;
    private final Repositories.InterventionRepository intRepo;
    private final AuditChainService auditService;

    public RoadDigService(Repositories.ZoneRepository zoneRepo,
                          Repositories.InterventionRepository intRepo,
                          AuditChainService auditService) {
        this.zoneRepo = zoneRepo;
        this.intRepo = intRepo;
        this.auditService = auditService;
    }

    @Transactional
    public Intervention requestDig(UserPrincipal actor, Dtos.DigRequest req) {
        if (req.endDate().isBefore(req.startDate())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "INVALID_DATE_RANGE", "endDate must be >= startDate");
        }
        Zone zone = zoneRepo.findById(req.zoneId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "ZONE_NOT_FOUND", "Zone not found"));

        if (req.priority() == Enums.Priority.EMERGENCY && actor.role() == Enums.Role.FIELD_OP) {
            throw new ApiException(HttpStatus.FORBIDDEN, "EMERGENCY_REQUIRES_ADMIN",
                    "Only TENANT_ADMIN or CENTRAL_COORDINATOR may submit an EMERGENCY override");
        }

        LocalDate moratoriumUntil = zone.getMoratoriumUntil();
        boolean inMoratorium = moratoriumUntil != null && !req.startDate().isAfter(moratoriumUntil);

        if (inMoratorium && req.priority() == Enums.Priority.ROUTINE) {
            throw new ApiException(HttpStatus.CONFLICT, "MORATORIUM_BLOCK",
                    "Corridor is protected under paving moratorium until " + moratoriumUntil,
                    Map.of("zoneId", zone.getZoneId(), "moratoriumUntil", moratoriumUntil.toString()));
        }

        if (inMoratorium && req.priority() == Enums.Priority.EMERGENCY) {
            if (req.description() == null || req.description().isBlank()) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "REASON_REQUIRED",
                        "Emergency moratorium override requires a mandatory reason");
            }
            if (!req.repairBondAttached()) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "REPAIR_BOND_REQUIRED",
                        "Emergency moratorium override requires repairBondAttached=true");
            }
        }

        List<Intervention> existing = intRepo.findByZoneIdAndModule(zone.getZoneId(), Enums.InterventionModule.ROAD_DIG);
        Optional<Intervention> collision = existing.stream()
                .filter(e -> e.getStatus() != Enums.InterventionStatus.COMPLETED)
                .filter(e -> datesOverlap(e.getStartDate(), e.getEndDate(), req.startDate(), req.endDate()))
                .filter(e -> !e.getTenantId().equals(actor.tenantId()))
                .findFirst();

        if (collision.isPresent() && req.priority() == Enums.Priority.ROUTINE) {
            Intervention clash = collision.get();
            throw new ApiException(HttpStatus.CONFLICT, "COLLISION_DETECTED",
                    "Date window overlaps an existing dig by another agency. Use Joint-Trench Merge.",
                    Map.of("conflictingId", clash.getId(), "conflictingTenant", clash.getTenantId(),
                            "window", clash.getStartDate() + " to " + clash.getEndDate()));
        }

        Intervention dig = new Intervention();
        dig.setId("DIG-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        dig.setTenantId(actor.tenantId());
        dig.setModule(Enums.InterventionModule.ROAD_DIG);
        dig.setZoneId(zone.getZoneId());
        dig.setTitle(req.title());
        dig.setDescription(req.description());
        dig.setStartDate(req.startDate());
        dig.setEndDate(req.endDate());
        dig.setPriority(req.priority());
        dig.setRepairBondAttached(req.repairBondAttached());
        dig.setStatus(Enums.InterventionStatus.APPROVED);
        Intervention saved = intRepo.save(dig);

        String action = (inMoratorium && req.priority() == Enums.Priority.EMERGENCY)
                ? "DIG_EMERGENCY_OVERRIDE" : "DIG_CREATED";
        auditService.append(actor.tenantId(), actor.userId(), saved.getId(), action,
                zone.getZoneId() + " " + req.startDate() + ".." + req.endDate() + " bond=" + req.repairBondAttached());
        return saved;
    }

    @Transactional
    public Dtos.MergeResponse mergeJointTrench(UserPrincipal actor, Dtos.MergeRequest req) {
        List<Intervention> items = intRepo.findAllById(req.interventionIds());
        if (items.size() < 2) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "MIN_TWO_REQUIRED", "At least 2 interventions required");
        }
        String zoneId = items.get(0).getZoneId();
        boolean sameZone = items.stream().allMatch(i -> i.getZoneId().equals(zoneId)
                && i.getModule() == Enums.InterventionModule.ROAD_DIG);
        if (!sameZone) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "ZONE_MISMATCH",
                    "All merged interventions must be ROAD_DIG records on the same corridor zone");
        }

        long sumDays = items.stream()
                .mapToLong(i -> ChronoUnit.DAYS.between(i.getStartDate(), i.getEndDate()) + 1)
                .sum();
        LocalDate minStart = items.stream().map(Intervention::getStartDate).min(LocalDate::compareTo).orElseThrow();
        LocalDate maxEnd = items.stream().map(Intervention::getEndDate).max(LocalDate::compareTo).orElseThrow();
        long combinedDays = ChronoUnit.DAYS.between(minStart, maxEnd) + 1;
        long savedDays = Math.max(0, sumDays - combinedDays);

        String groupId = "JT-" + UUID.randomUUID().toString().substring(0, 6).toUpperCase();
        for (Intervention i : items) {
            i.setJointGroupId(groupId);
            i.setStatus(Enums.InterventionStatus.MERGED);
        }
        intRepo.saveAll(items);

        auditService.append(actor.tenantId(), actor.userId(), groupId, "JOINT_TRENCH_MERGED",
                "zone=" + zoneId + " ids=" + req.interventionIds() + " daysSaved=" + savedDays);

        return new Dtos.MergeResponse(groupId, savedDays, req.interventionIds());
    }

    @Transactional
    public Zone setMoratorium(UserPrincipal actor, String zoneId, Dtos.MoratoriumRequest req) {
        Zone zone = zoneRepo.findById(zoneId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "ZONE_NOT_FOUND", "Zone not found"));
        zone.setPavedAt(req.pavedAt());
        zone.setMoratoriumDays(req.moratoriumDays());
        Zone saved = zoneRepo.save(zone);
        auditService.append(actor.tenantId(), actor.userId(), zoneId, "MORATORIUM_UPDATED",
                "pavedAt=" + req.pavedAt() + " days=" + req.moratoriumDays());
        return saved;
    }

    public static boolean datesOverlap(LocalDate s1, LocalDate e1, LocalDate s2, LocalDate e2) {
        return !s1.isAfter(e2) && !e1.isBefore(s2);
    }
}
