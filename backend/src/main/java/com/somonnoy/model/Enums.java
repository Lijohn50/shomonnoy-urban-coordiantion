package com.somonnoy.model;

public final class Enums {
    private Enums() {}

    public enum TenantType {
        CITY_CORP,
        UTILITY,
        NGO
    }

    public enum Role {
        CENTRAL_COORDINATOR,
        TENANT_ADMIN,
        FIELD_OP,
        AUDITOR
    }

    public enum InterventionModule {
        ROAD_DIG,
        UTILITY_SHUTDOWN,
        NGO_CAMPAIGN
    }

    public enum Priority {
        ROUTINE,
        EMERGENCY
    }

    public enum InterventionStatus {
        DRAFT,
        APPROVED,
        MERGED,
        ACTIVE,
        COMPLETED
    }

    public enum AlertStatus {
        PENDING,
        ACCEPTED,
        RESOLVED
    }
}
