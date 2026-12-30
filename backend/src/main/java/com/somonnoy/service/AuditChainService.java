package com.somonnoy.service;

import com.somonnoy.dto.Dtos;
import com.somonnoy.model.AuditEvent;
import com.somonnoy.repository.Repositories;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Instant;
import java.util.HexFormat;
import java.util.List;
import java.util.UUID;

@Service
public class AuditChainService {
    private static final String GENESIS_HASH = "GENESIS";
    private final Repositories.AuditEventRepository auditRepo;

    public AuditChainService(Repositories.AuditEventRepository auditRepo) {
        this.auditRepo = auditRepo;
    }

    @Transactional
    public AuditEvent append(String tenantId, String actorUserId, String entityId, String action, String payloadSummary) {
        var prev = auditRepo.findTopByOrderBySeqNumDesc();
        long nextSeq = prev.map(e -> e.getSeqNum() + 1).orElse(1L);
        String prevHash = prev.map(AuditEvent::getEventHash).orElse(GENESIS_HASH);
        Instant now = Instant.now();
        String eventId = "EVT-" + String.format("%04d", nextSeq) + "-" + UUID.randomUUID().toString().substring(0, 6);

        AuditEvent ev = new AuditEvent();
        ev.setEventId(eventId);
        ev.setSeqNum(nextSeq);
        ev.setTenantId(tenantId);
        ev.setActorUserId(actorUserId);
        ev.setEntityId(entityId);
        ev.setAction(action);
        ev.setPayloadSummary(payloadSummary == null ? "" : payloadSummary.substring(0, Math.min(payloadSummary.length(), 400)));
        ev.setPrevHash(prevHash);
        ev.setCreatedAtUtc(now);
        ev.setEventHash(computeHash(ev));
        return auditRepo.save(ev);
    }

    public Dtos.AuditVerifyResponse verifyChain() {
        List<AuditEvent> events = auditRepo.findAllByOrderBySeqNumAsc();
        return verifySequence(events);
    }

    /**
     * In-memory dry-run tamper simulation. Never mutates the database.
     */
    public Dtos.AuditVerifyResponse simulateTamper(String targetEventId) {
        List<AuditEvent> events = auditRepo.findAllByOrderBySeqNumAsc();
        if (events.isEmpty()) {
            return new Dtos.AuditVerifyResponse(true, 0, null, "No audit events present");
        }
        String chosenId = (targetEventId == null || targetEventId.isBlank())
                ? events.get(events.size() - 1).getEventId()
                : targetEventId;

        List<AuditEvent> copies = events.stream().map(src -> {
            AuditEvent copy = new AuditEvent();
            copy.setEventId(src.getEventId());
            copy.setSeqNum(src.getSeqNum());
            copy.setTenantId(src.getTenantId());
            copy.setActorUserId(src.getActorUserId());
            copy.setEntityId(src.getEntityId());
            copy.setAction(src.getAction());
            copy.setPrevHash(src.getPrevHash());
            copy.setEventHash(src.getEventHash());
            copy.setCreatedAtUtc(src.getCreatedAtUtc());
            copy.setPayloadSummary(src.getEventId().equals(chosenId)
                    ? src.getPayloadSummary() + " [SIMULATED_TAMPER]"
                    : src.getPayloadSummary());
            return copy;
        }).toList();

        return verifySequence(copies);
    }

    public String exportCsv() {
        StringBuilder sb = new StringBuilder();
        sb.append("seqNum,eventId,tenantId,actorUserId,entityId,action,prevHash,eventHash,createdAtUtc,payloadSummary\n");
        for (AuditEvent ev : auditRepo.findAllByOrderBySeqNumAsc()) {
            sb.append(ev.getSeqNum()).append(',')
              .append(csv(ev.getEventId())).append(',')
              .append(csv(ev.getTenantId())).append(',')
              .append(csv(ev.getActorUserId())).append(',')
              .append(csv(ev.getEntityId())).append(',')
              .append(csv(ev.getAction())).append(',')
              .append(csv(ev.getPrevHash())).append(',')
              .append(csv(ev.getEventHash())).append(',')
              .append(csv(ev.getCreatedAtUtc().toString())).append(',')
              .append(csv(ev.getPayloadSummary())).append('\n');
        }
        return sb.toString();
    }

    private String csv(String v) {
        if (v == null) return "\"\"";
        return "\"" + v.replace("\"", "\"\"") + "\"";
    }

    private Dtos.AuditVerifyResponse verifySequence(List<AuditEvent> events) {
        String expectedPrev = GENESIS_HASH;
        for (AuditEvent ev : events) {
            if (!expectedPrev.equals(ev.getPrevHash())) {
                return new Dtos.AuditVerifyResponse(false, events.size(), ev.getEventId(),
                        "Broken prevHash link at " + ev.getEventId());
            }
            String recomputed = computeHash(ev);
            if (!recomputed.equals(ev.getEventHash())) {
                return new Dtos.AuditVerifyResponse(false, events.size(), ev.getEventId(),
                        "SHA-256 hash mismatch detected at " + ev.getEventId());
            }
            expectedPrev = ev.getEventHash();
        }
        return new Dtos.AuditVerifyResponse(true, events.size(), null, "All events verified intact");
    }

    /** In-memory dry-run tamper simulation. Never mutates persisted audit_events. */
    public Dtos.AuditVerifyResponse simulateTamper(String targetEventId) {
        List<AuditEvent> events = auditRepo.findAllByOrderBySeqNumAsc();
        if (events.isEmpty()) {
            return new Dtos.AuditVerifyResponse(true, 0, null, "No events to simulate");
        }
        AuditEvent target = events.stream()
                .filter(e -> e.getEventId().equals(targetEventId))
                .findFirst()
                .orElse(events.get(0));

        AuditEvent copy = new AuditEvent();
        copy.setEventId(target.getEventId());
        copy.setSeqNum(target.getSeqNum());
        copy.setTenantId(target.getTenantId());
        copy.setActorUserId(target.getActorUserId());
        copy.setEntityId(target.getEntityId());
        copy.setAction(target.getAction());
        copy.setPayloadSummary(target.getPayloadSummary() + " [SIMULATED_TAMPER]");
        copy.setPrevHash(target.getPrevHash());
        copy.setCreatedAtUtc(target.getCreatedAtUtc());
        copy.setEventHash(target.getEventHash());

        String recomputed = computeHash(copy);
        if (!recomputed.equals(copy.getEventHash())) {
            return new Dtos.AuditVerifyResponse(false, events.size(), copy.getEventId(),
                    "IN-MEMORY SIMULATION: SHA-256 mismatch detected at " + copy.getEventId()
                            + " (stored hash does not match altered payload). Real DB remains untouched.");
        }
        return new Dtos.AuditVerifyResponse(true, events.size(), null, "No mismatch detected");
    }

    public String computeHash(AuditEvent ev) {
        String canonical = String.join("|",
                ev.getEventId(),
                String.valueOf(ev.getSeqNum()),
                ev.getTenantId(),
                ev.getActorUserId(),
                ev.getEntityId(),
                ev.getAction(),
                ev.getPrevHash(),
                ev.getPayloadSummary(),
                ev.getCreatedAtUtc().toString()
        );
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hash = digest.digest(canonical.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(hash);
        } catch (Exception e) {
            throw new IllegalStateException("SHA-256 unavailable", e);
        }
    }
}
