package com.somonnoy.model;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "zones")
public class Zone {
    @Id
    @Column(length = 64)
    private String zoneId;

    @Column(nullable = false, length = 32)
    private String wardCode;

    @Column(nullable = false, length = 160)
    private String segmentLabel;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String coordinatesJson;

    private LocalDate pavedAt;

    private int moratoriumDays;

    private int riskScore;

    public Zone() {}

    public Zone(String zoneId, String wardCode, String segmentLabel, String coordinatesJson,
                LocalDate pavedAt, int moratoriumDays, int riskScore) {
        this.zoneId = zoneId;
        this.wardCode = wardCode;
        this.segmentLabel = segmentLabel;
        this.coordinatesJson = coordinatesJson;
        this.pavedAt = pavedAt;
        this.moratoriumDays = moratoriumDays;
        this.riskScore = riskScore;
    }

    public LocalDate getMoratoriumUntil() {
        return (pavedAt == null || moratoriumDays <= 0) ? null : pavedAt.plusDays(moratoriumDays);
    }

    public String getZoneId() { return zoneId; }
    public String getWardCode() { return wardCode; }
    public String getSegmentLabel() { return segmentLabel; }
    public String getCoordinatesJson() { return coordinatesJson; }
    public LocalDate getPavedAt() { return pavedAt; }
    public void setPavedAt(LocalDate pavedAt) { this.pavedAt = pavedAt; }
    public int getMoratoriumDays() { return moratoriumDays; }
    public void setMoratoriumDays(int moratoriumDays) { this.moratoriumDays = moratoriumDays; }
    public int getRiskScore() { return riskScore; }
}
