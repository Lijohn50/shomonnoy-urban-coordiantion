package com.somonnoy.model;

import jakarta.persistence.*;
import java.time.Instant;
import java.time.LocalDate;

@Entity
@Table(name = "interventions", indexes = {
        @Index(name = "idx_int_zone_module", columnList = "zoneId,module"),
        @Index(name = "idx_int_tenant", columnList = "tenantId")
})
public class Intervention {
    @Id
    @Column(length = 64)
    private String id;

    @Column(nullable = false, length = 64)
    private String tenantId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 32)
    private Enums.InterventionModule module;

    @Column(nullable = false, length = 64)
    private String zoneId;

    @Column(nullable = false, length = 160)
    private String title;

    @Column(length = 500)
    private String description;

    @Column(nullable = false)
    private LocalDate startDate;

    @Column(nullable = false)
    private LocalDate endDate;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 24)
    private Enums.Priority priority = Enums.Priority.ROUTINE;

    private Integer targetQty;

    private Integer claimedQty = 0;

    @Column(length = 64)
    private String jointGroupId;

    private Boolean repairBondAttached = false;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 24)
    private Enums.InterventionStatus status = Enums.InterventionStatus.APPROVED;

    @Version
    private Long version;

    @Column(nullable = false)
    private Instant createdAtUtc = Instant.now();

    public Intervention() {}

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getTenantId() { return tenantId; }
    public void setTenantId(String tenantId) { this.tenantId = tenantId; }
    public Enums.InterventionModule getModule() { return module; }
    public void setModule(Enums.InterventionModule module) { this.module = module; }
    public String getZoneId() { return zoneId; }
    public void setZoneId(String zoneId) { this.zoneId = zoneId; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public LocalDate getStartDate() { return startDate; }
    public void setStartDate(LocalDate startDate) { this.startDate = startDate; }
    public LocalDate getEndDate() { return endDate; }
    public void setEndDate(LocalDate endDate) { this.endDate = endDate; }
    public Enums.Priority getPriority() { return priority; }
    public void setPriority(Enums.Priority priority) { this.priority = priority; }
    public Integer getTargetQty() { return targetQty; }
    public void setTargetQty(Integer targetQty) { this.targetQty = targetQty; }
    public Integer getClaimedQty() { return claimedQty; }
    public void setClaimedQty(Integer claimedQty) { this.claimedQty = claimedQty; }
    public String getJointGroupId() { return jointGroupId; }
    public void setJointGroupId(String jointGroupId) { this.jointGroupId = jointGroupId; }
    public Boolean getRepairBondAttached() { return repairBondAttached; }
    public void setRepairBondAttached(Boolean repairBondAttached) { this.repairBondAttached = repairBondAttached; }
    public Enums.InterventionStatus getStatus() { return status; }
    public void setStatus(Enums.InterventionStatus status) { this.status = status; }
    public Long getVersion() { return version; }
    public Instant getCreatedAtUtc() { return createdAtUtc; }
    public void setCreatedAtUtc(Instant createdAtUtc) { this.createdAtUtc = createdAtUtc; }
}
