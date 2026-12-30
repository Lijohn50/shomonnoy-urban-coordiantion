package com.somonnoy.repository;

import com.somonnoy.model.*;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public final class Repositories {
    private Repositories() {}

    public interface TenantRepository extends JpaRepository<Tenant, String> {
        List<Tenant> findByType(Enums.TenantType type);
    }

    public interface UserRepository extends JpaRepository<User, String> {
        Optional<User> findByEmailIgnoreCase(String email);
    }

    public interface ZoneRepository extends JpaRepository<Zone, String> {
        List<Zone> findAllByOrderByWardCodeAscZoneIdAsc();
    }

    public interface InterventionRepository extends JpaRepository<Intervention, String> {
        List<Intervention> findByModuleOrderByCreatedAtUtcDesc(Enums.InterventionModule module);
        List<Intervention> findByZoneIdAndModule(String zoneId, Enums.InterventionModule module);
        List<Intervention> findByTenantIdOrderByCreatedAtUtcDesc(String tenantId);
        List<Intervention> findByModuleAndStatusIn(Enums.InterventionModule module, List<Enums.InterventionStatus> statuses);
    }

    public interface AlertRepository extends JpaRepository<CrossTenantAlert, String> {
        List<CrossTenantAlert> findByTargetTenantIdOrderByCreatedAtUtcDesc(String targetTenantId);
        List<CrossTenantAlert> findAllByOrderByCreatedAtUtcDesc();
    }

    public interface AuditEventRepository extends JpaRepository<AuditEvent, String> {
        List<AuditEvent> findAllByOrderBySeqNumAsc();
        Optional<AuditEvent> findTopByOrderBySeqNumDesc();
    }
}
