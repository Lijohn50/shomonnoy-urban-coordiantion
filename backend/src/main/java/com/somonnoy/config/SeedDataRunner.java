package com.somonnoy.config;

import com.somonnoy.model.*;
import com.somonnoy.repository.Repositories;
import com.somonnoy.service.AuditChainService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDate;

@Component
public class SeedDataRunner implements CommandLineRunner {
    private final Repositories.TenantRepository tenantRepo;
    private final Repositories.UserRepository userRepo;
    private final Repositories.ZoneRepository zoneRepo;
    private final Repositories.InterventionRepository intRepo;
    private final AuditChainService auditService;
    private final PasswordEncoder encoder;
    private final boolean enabled;

    public SeedDataRunner(Repositories.TenantRepository tenantRepo,
                          Repositories.UserRepository userRepo,
                          Repositories.ZoneRepository zoneRepo,
                          Repositories.InterventionRepository intRepo,
                          AuditChainService auditService,
                          PasswordEncoder encoder,
                          @Value("${app.seed.enabled:true}") boolean enabled) {
        this.tenantRepo = tenantRepo;
        this.userRepo = userRepo;
        this.zoneRepo = zoneRepo;
        this.intRepo = intRepo;
        this.auditService = auditService;
        this.encoder = encoder;
        this.enabled = enabled;
    }

    @Override
    public void run(String... args) {
        if (!enabled || tenantRepo.count() > 0) return;

        tenantRepo.save(new Tenant("T-DNCC", "DNCC Mock (City Corp)", Enums.TenantType.CITY_CORP, "ROAD_DIG,AUDIT"));
        tenantRepo.save(new Tenant("T-WASA", "WASA Mock (Water Utility)", Enums.TenantType.UTILITY, "ROAD_DIG,UTILITY_SHUTDOWN"));
        tenantRepo.save(new Tenant("T-DESCO", "DESCO Mock (Power Utility)", Enums.TenantType.UTILITY, "ROAD_DIG,UTILITY_SHUTDOWN"));
        tenantRepo.save(new Tenant("T-NGO-A", "NGO Alpha Mock", Enums.TenantType.NGO, "NGO_CAMPAIGN,ALERTS"));
        tenantRepo.save(new Tenant("T-AUD", "Independent Audit Mock", Enums.TenantType.CITY_CORP, "AUDIT"));

        String pw = encoder.encode("DemoPass#2026");
        userRepo.save(new User("U-COORD", "T-DNCC", "Rafiqul Hasan (Mock)", "coord@dncc.demo", pw, Enums.Role.CENTRAL_COORDINATOR));
        userRepo.save(new User("U-WASA", "T-WASA", "Nadia Islam (Mock)", "admin@wasa.demo", pw, Enums.Role.TENANT_ADMIN));
        userRepo.save(new User("U-DESCO", "T-DESCO", "Tariq Mahmud (Mock)", "admin@desco.demo", pw, Enums.Role.TENANT_ADMIN));
        userRepo.save(new User("U-NGO-A", "T-NGO-A", "Farhana Akter (Mock)", "admin@ngo-alpha.demo", pw, Enums.Role.TENANT_ADMIN));
        userRepo.save(new User("U-NGO-F", "T-NGO-A", "Sajid Ahmed (Mock)", "field@ngo-alpha.demo", pw, Enums.Role.FIELD_OP));
        userRepo.save(new User("U-AUD", "T-AUD", "Dr. Kamal Uddin (Mock)", "auditor@somonnoy.demo", pw, Enums.Role.AUDITOR));

        LocalDate today = LocalDate.now();
        // Protected under 180-day moratorium (paved 30 days ago)
        zoneRepo.save(new Zone("W15-S01", "WARD-15", "Satmasjid Road Seg-A (Protected)",
                "[[23.7465,90.3760],[23.7495,90.3742]]", today.minusDays(30), 180, 72));
        // Clear corridor with overlap opportunity
        zoneRepo.save(new Zone("W15-S02", "WARD-15", "Road 27 Connector Seg-B",
                "[[23.7510,90.3768],[23.7538,90.3812]]", today.minusDays(240), 180, 48));
        // High-risk Ward 16 corridor (gap ward!)
        zoneRepo.save(new Zone("W16-S01", "WARD-16", "Green Road East Seg-C",
                "[[23.7440,90.3860],[23.7482,90.3878]]", today.minusDays(300), 180, 84));
        zoneRepo.save(new Zone("W16-S02", "WARD-16", "Panthapath Link Seg-D",
                "[[23.7518,90.3845],[23.7522,90.3910]]", today.minusDays(15), 180, 61));

        // Seed active dig on W15-S02 (creates collision demo for DESCO)
        Intervention dig1 = new Intervention();
        dig1.setId("DIG-SEED-01");
        dig1.setTenantId("T-WASA");
        dig1.setModule(Enums.InterventionModule.ROAD_DIG);
        dig1.setZoneId("W15-S02");
        dig1.setTitle("Water Main Replacement (WASA)");
        dig1.setDescription("Synthetic seeded road dig for overlap demo");
        dig1.setStartDate(today.plusDays(2));
        dig1.setEndDate(today.plusDays(8));
        dig1.setPriority(Enums.Priority.ROUTINE);
        dig1.setStatus(Enums.InterventionStatus.APPROVED);
        intRepo.save(dig1);

        // Seed NGO campaigns: Ward 15 at 80%, Ward 16 at 12%
        Intervention aid15 = new Intervention();
        aid15.setId("AID-W15-01");
        aid15.setTenantId("T-NGO-A");
        aid15.setModule(Enums.InterventionModule.NGO_CAMPAIGN);
        aid15.setZoneId("W15-S01");
        aid15.setTitle("Ward 15 Safe Water & Hygiene Kits");
        aid15.setStartDate(today.minusDays(2));
        aid15.setEndDate(today.plusDays(14));
        aid15.setTargetQty(500);
        aid15.setClaimedQty(400);
        aid15.setStatus(Enums.InterventionStatus.ACTIVE);
        intRepo.save(aid15);

        Intervention aid16 = new Intervention();
        aid16.setId("AID-W16-01");
        aid16.setTenantId("T-NGO-A");
        aid16.setModule(Enums.InterventionModule.NGO_CAMPAIGN);
        aid16.setZoneId("W16-S01");
        aid16.setTitle("Ward 16 Safe Water & Hygiene Kits");
        aid16.setStartDate(today.minusDays(1));
        aid16.setEndDate(today.plusDays(14));
        aid16.setTargetQty(500);
        aid16.setClaimedQty(60);
        aid16.setStatus(Enums.InterventionStatus.ACTIVE);
        intRepo.save(aid16);

        auditService.append("T-WASA", "U-WASA", dig1.getId(), "DIG_SEEDED", "Initial Ward 15 water main dig");
        auditService.append("T-NGO-A", "U-NGO-A", aid15.getId(), "AID_SEEDED", "Ward 15 400/500 kits claimed");
        auditService.append("T-NGO-A", "U-NGO-A", aid16.getId(), "AID_SEEDED", "Ward 16 60/500 kits claimed (gap ward)");
    }
}
