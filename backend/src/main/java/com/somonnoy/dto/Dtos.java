package com.somonnoy.dto;

import com.somonnoy.model.Enums;
import jakarta.validation.constraints.*;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

public final class Dtos {
    private Dtos() {}

    public record LoginRequest(
            @NotBlank @Email String email,
            @NotBlank String password
    ) {}

    public record LoginResponse(
            String token,
            String userId,
            String fullName,
            String email,
            String tenantId,
            String tenantName,
            Enums.TenantType tenantType,
            Enums.Role role
    ) {}

    public record MoratoriumRequest(
            @NotNull LocalDate pavedAt,
            @Min(0) @Max(730) int moratoriumDays
    ) {}

    public record DigRequest(
            @NotBlank String zoneId,
            @NotBlank @Size(max = 160) String title,
            @Size(max = 500) String description,
            @NotNull LocalDate startDate,
            @NotNull LocalDate endDate,
            @NotNull Enums.Priority priority,
            boolean repairBondAttached
    ) {}

    public record MergeRequest(
            @NotEmpty @Size(min = 2, max = 5) List<String> interventionIds
    ) {}

    public record MergeResponse(
            String jointGroupId,
            long roadClosureDaysSaved,
            List<String> mergedIds
    ) {}

    public record AidClaimRequest(
            @NotBlank String interventionId,
            @Positive int requestedQty
    ) {}

    public record AidCampaignRequest(
            @NotBlank String zoneId,
            @NotBlank @Size(max = 160) String title,
            @NotNull LocalDate startDate,
            @NotNull LocalDate endDate,
            @Positive int targetQty
    ) {}

    public record ShutdownRequest(
            @NotBlank String zoneId,
            @NotBlank @Size(max = 160) String title,
            @Size(max = 500) String description,
            @NotNull LocalDate startDate,
            @NotNull LocalDate endDate,
            @NotNull Enums.Priority priority
    ) {}

    public record AuditVerifyResponse(
            boolean valid,
            int checkedCount,
            String brokenAtEventId,
            String reason
    ) {}

    public record ApiError(
            int status,
            String errorCode,
            String message,
            Map<String, Object> details
    ) {}
}
