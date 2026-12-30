package com.somonnoy;

import com.somonnoy.config.ApiException;
import com.somonnoy.config.UserPrincipal;
import com.somonnoy.dto.Dtos;
import com.somonnoy.model.*;
import com.somonnoy.repository.Repositories;
import com.somonnoy.service.*;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpStatus;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@ActiveProfiles("dev")
@Transactional
class SomonnoyEnginesTest {

    @Autowired private RoadDigService roadDigService;
    @Autowired private FieldAidService fieldAidService;
    @Autowired private ImpactBusService impactBusService;
    @Autowired private AuditChainService auditChainService;
    @Autowired private Repositories.InterventionRepository intRepo;

    private final UserPrincipal wasaAdmin = new UserPrincipal(
            "U-WASA", "admin@wasa.demo", "T-WASA", Enums.TenantType.UTILITY, Enums.Role.TENANT_ADMIN);
    private final UserPrincipal descoAdmin = new UserPrincipal(
            "U-DESCO", "admin@desco.demo", "T-DESCO", Enums.TenantType.UTILITY, Enums.Role.TENANT_ADMIN);
    private final UserPrincipal coord = new UserPrincipal(
            "U-COORD", "coord@dncc.demo", "T-DNCC", Enums.TenantType.CITY_CORP, Enums.Role.CENTRAL_COORDINATOR);
    private final UserPrincipal ngoAdmin = new UserPrincipal(
            "U-NGO-A", "admin@ngo-alpha.demo", "T-NGO-A", Enums.TenantType.NGO, Enums.Role.TENANT_ADMIN);

    @Test
    void moratoriumBlocksRoutineDigWith409() {
        LocalDate today = LocalDate.now();
        Dtos.DigRequest req = new Dtos.DigRequest(
                "W15-S01", "Routine Cable Lay", "Standard trench",
                today.plusDays(1), today.plusDays(5), Enums.Priority.ROUTINE, false
        );
        ApiException ex = assertThrows(ApiException.class, () -> roadDigService.requestDig(descoAdmin, req));
        assertEquals(HttpStatus.CONFLICT, ex.getStatus());
        assertEquals("MORATORIUM_BLOCK", ex.getErrorCode());
    }

    @Test
    void emergencyOverrideWithBondSucceedsAndSealsHashChain() {
        LocalDate today = LocalDate.now();
        Dtos.DigRequest req = new Dtos.DigRequest(
                "W15-S01", "Burst Pipe Emergency", "Major water main leak",
                today.plusDays(1), today.plusDays(3), Enums.Priority.EMERGENCY, true
        );
        Intervention saved = roadDigService.requestDig(wasaAdmin, req);
        assertNotNull(saved.getId());
        assertTrue(auditChainService.verifyChain().valid());
    }

    @Test
    void twoUtilityOverlapTriggersCollisionAndJointTrenchMergeSavesDays() {
        LocalDate today = LocalDate.now();
        Dtos.DigRequest clash = new Dtos.DigRequest(
                "W15-S02", "Fiber Line Cut", "DESCO underground line",
                today.plusDays(3), today.plusDays(7), Enums.Priority.ROUTINE, false
        );
        ApiException ex = assertThrows(ApiException.class, () -> roadDigService.requestDig(descoAdmin, clash));
        assertEquals(HttpStatus.CONFLICT, ex.getStatus());
        assertEquals("COLLISION_DETECTED", ex.getErrorCode());

        // Create second non-overlapping entry & merge into shared joint trench
        Dtos.DigRequest nextWindow = new Dtos.DigRequest(
                "W15-S02", "Fiber Line Joint Trench", "Scheduled after merge",
                today.plusDays(10), today.plusDays(12), Enums.Priority.ROUTINE, false
        );
        Intervention second = roadDigService.requestDig(descoAdmin, nextWindow);
        Dtos.MergeResponse merged = roadDigService.mergeJointTrench(
                coord, new Dtos.MergeRequest(List.of("DIG-SEED-01", second.getId())));
        assertNotNull(merged.jointGroupId());
        assertTrue(intRepo.findById(second.getId()).orElseThrow().getStatus() == Enums.InterventionStatus.MERGED);
    }

    @Test
    void ngoOverCoverageBlocks409AndSteersToLowestCoveredWard() {
        Dtos.AidClaimRequest overClaim = new Dtos.AidClaimRequest("AID-W15-01", 150);
        ApiException ex = assertThrows(ApiException.class, () -> fieldAidService.claimQuota(ngoAdmin, overClaim));
        assertEquals(HttpStatus.CONFLICT, ex.getStatus());
        assertEquals("OVER_COVERAGE_BLOCK", ex.getErrorCode());
        assertEquals("W16-S01", ex.getDetails().get("suggestedZoneId"));
    }

    @Test
    void utilityShutdownAutoDispatchesCrossTenantAlertToNgo() {
        LocalDate today = LocalDate.now();
        Dtos.ShutdownRequest req = new Dtos.ShutdownRequest(
                "W16-S01", "16-Hour Water Supply Shutdown", "Scheduled valve repair",
                today.plusDays(1), today.plusDays(2), Enums.Priority.EMERGENCY
        );
        Map<String, Object> result = impactBusService.publishShutdown(wasaAdmin, req);
        assertTrue((int) result.get("alertsDispatched") >= 1);
    }

    @Test
    void crossTenantAlertAcceptanceBlockedWith403() {
        LocalDate today = LocalDate.now();
        Map<String, Object> result = impactBusService.publishShutdown(wasaAdmin,
                new Dtos.ShutdownRequest("W15-S01", "Maintenance Outage", "Line flush",
                        today.plusDays(1), today.plusDays(2), Enums.Priority.ROUTINE));
        @SuppressWarnings("unchecked")
        List<CrossTenantAlert> alerts = (List<CrossTenantAlert>) result.get("alerts");
        String alertId = alerts.get(0).getId();

        ApiException ex = assertThrows(ApiException.class, () -> impactBusService.acceptAlert(descoAdmin, alertId));
        assertEquals(HttpStatus.FORBIDDEN, ex.getStatus());
    }

    @Test
    void tamperSimulationDetectsMismatchWithoutMutatingDatabase() {
        Dtos.AuditVerifyResponse sim = auditChainService.simulateTamper(null);
        assertFalse(sim.valid());
        assertNotNull(sim.brokenAtEventId());
        assertTrue(auditChainService.verifyChain().valid());
    }
}
