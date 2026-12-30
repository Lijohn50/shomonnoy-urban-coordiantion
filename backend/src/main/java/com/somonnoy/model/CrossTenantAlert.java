package com.somonnoy.model;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "cross_tenant_alerts")
public class CrossTenantAlert {
    @Id
    @Column(length = 64)
    private String id;

    @Column(nullable = false, length = 64)
    private String sourceInterventionId;

    @Column(nullable = false, length = 64)
    private String targetTenantId;

    @Column(nullable = false, length = 64)
    private String zoneId;

    @Column(nullable = false, length = 64)
    private String alertType;

    @Column(nullable = false, length = 400)
    private String message;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 24)
    private Enums.AlertStatus status = Enums.AlertStatus.PENDING;

    @Column(length = 64)
    private String acceptedByUserId;

    @Column(nullable = false)
    private Instant createdAtUtc = Instant.now();

    public CrossTenantAlert() {}

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getSourceInterventionId() { return sourceInterventionId; }
    public void setSourceInterventionId(String sourceInterventionId) { this.sourceInterventionId = sourceInterventionId; }
    public String getTargetTenantId() { return targetTenantId; }
    public void setTargetTenantId(String targetTenantId) { this.targetTenantId = targetTenantId; }
    public String getZoneId() { return zoneId; }
    public void setZoneId(String zoneId) { this.zoneId = zoneId; }
    public String getAlertType() { return alertType; }
    public void setAlertType(String alertType) { this.alertType = alertType; }
    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
    public Enums.AlertStatus getStatus() { return status; }
    public void setStatus(Enums.AlertStatus status) { this.status = status; }
    public String getAcceptedByUserId() { return acceptedByUserId; }
    public void setAcceptedByUserId(String acceptedByUserId) { this.acceptedByUserId = acceptedByUserId; }
    public Instant getCreatedAtUtc() { return createdAtUtc; }
    public void setCreatedAtUtc(Instant createdAtUtc) { this.createdAtUtc = createdAtUtc; }
}
