package com.somonnoy.model;

import jakarta.persistence.*;

@Entity
@Table(name = "tenants")
public class Tenant {
    @Id
    @Column(length = 64)
    private String id;

    @Column(nullable = false, length = 120)
    private String name;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 32)
    private Enums.TenantType type;

    @Column(nullable = false, length = 200)
    private String enabledModules;

    public Tenant() {}

    public Tenant(String id, String name, Enums.TenantType type, String enabledModules) {
        this.id = id;
        this.name = name;
        this.type = type;
        this.enabledModules = enabledModules;
    }

    public String getId() { return id; }
    public String getName() { return name; }
    public Enums.TenantType getType() { return type; }
    public String getEnabledModules() { return enabledModules; }
}
