"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/lib/auth";
import { API_BASE, SEED_INTERVENTIONS, SEED_ZONES } from "@/lib/mockData";
import { Intervention } from "@/lib/types";
import StatusTag from "@/components/StatusTag";

export default function FieldAidPage() {
  const { user, apiMode } = useAuth();
  const [campaigns, setCampaigns] = useState<Intervention[]>(
    SEED_INTERVENTIONS.filter((i) => i.module === "NGO_CAMPAIGN")
  );
  const [selectedId, setSelectedId] = useState("AID-W15-01");
  const [qty, setQty] = useState(150);

  // New campaign state
  const [newZone, setNewZone] = useState("W16-S02");
  const [newTitle, setNewTitle] = useState("Emergency Clean Water Packets");
  const [newTarget, setNewTarget] = useState(300);

  const [feedback, setFeedback] = useState<{
    tone: "crimson" | "forest";
    code: string;
    msg: string;
    suggestedId?: string;
    suggestedZone?: string;
    suggestedPct?: number;
  } | null>(null);

  useEffect(() => {
    if (!user || apiMode !== "live") return;
    fetch(`${API_BASE}/api/v1/interventions?module=NGO_CAMPAIGN`, {
      headers: { Authorization: `Bearer ${user.token}` },
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d) setCampaigns(d);
      })
      .catch(() => {});
  }, [user, apiMode]);

  const handleClaim = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    if (!user) {
      setFeedback({ tone: "crimson", code: "AUTH_REQUIRED", msg: "Sign in as an NGO or Coordinator to claim ward quotas." });
      return;
    }

    if (apiMode === "live") {
      try {
        const res = await fetch(`${API_BASE}/api/v1/interventions/aid/claim`, {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${user.token}` },
          body: JSON.stringify({ interventionId: selectedId, requestedQty: qty }),
        });
        const data = await res.json();
        if (!res.ok) {
          setFeedback({
            tone: "crimson",
            code: data.errorCode || `HTTP ${res.status}`,
            msg: data.message,
            suggestedId: data.details?.suggestedCampaignId,
            suggestedZone: data.details?.suggestedZoneId,
            suggestedPct: data.details?.suggestedCoveragePct,
          });
          return;
        }
        setCampaigns((prev) => prev.map((c) => (c.id === data.id ? data : c)));
        setFeedback({ tone: "forest", code: "CLAIM_ACCEPTED", msg: `Updated ${data.id}: ${data.claimedQty}/${data.targetQty} kits claimed.` });
        return;
      } catch {}
    }

    const camp = campaigns.find((c) => c.id === selectedId);
    if (!camp || !camp.targetQty) return;
    const current = camp.claimedQty ?? 0;
    if (current + qty > camp.targetQty) {
      const lowest = [...campaigns]
        .filter((c) => c.id !== camp.id && (c.targetQty ?? 0) > 0)
        .sort((a, b) => (a.claimedQty ?? 0) / (a.targetQty ?? 1) - (b.claimedQty ?? 0) / (b.targetQty ?? 1))[0];
      setFeedback({
        tone: "crimson",
        code: "HTTP 409 · OVER_COVERAGE_BLOCK",
        msg: `Claiming ${qty} kits exceeds remaining quota (${camp.targetQty - current} left) on ${camp.zoneId}.`,
        suggestedId: lowest?.id,
        suggestedZone: lowest?.zoneId,
        suggestedPct: lowest ? Math.round(((lowest.claimedQty ?? 0) / (lowest.targetQty ?? 1)) * 100) : undefined,
      });
      return;
    }
    setCampaigns((prev) =>
      prev.map((c) =>
        c.id === camp.id
          ? { ...c, claimedQty: current + qty, status: current + qty >= camp.targetQty! ? "COMPLETED" : "ACTIVE" }
          : c
      )
    );
    setFeedback({ tone: "forest", code: "CLAIM_ACCEPTED", msg: `Preview updated: ${camp.zoneId} now at ${current + qty}/${camp.targetQty} kits.` });
  };

  const handleCreateCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const startDate = new Date().toISOString().slice(0, 10);
    const endDate = new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10);
    if (apiMode === "live") {
      const res = await fetch(`${API_BASE}/api/v1/interventions/aid/campaign`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${user.token}` },
        body: JSON.stringify({ zoneId: newZone, title: newTitle, startDate, endDate, targetQty: newTarget }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ tone: "crimson", code: data.errorCode || `HTTP ${res.status}`, msg: data.message });
        return;
      }
      setCampaigns((prev) => [data, ...prev]);
      setFeedback({ tone: "forest", code: "CAMPAIGN_CREATED", msg: `Created ${data.id} targeting ${newTarget} kits.` });
      return;
    }
    const created: Intervention = {
      id: `AID-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
      tenantId: user.tenantId,
      module: "NGO_CAMPAIGN",
      zoneId: newZone,
      title: newTitle,
      startDate,
      endDate,
      priority: "ROUTINE",
      targetQty: newTarget,
      claimedQty: 0,
      status: "ACTIVE",
    };
    setCampaigns((prev) => [created, ...prev]);
    setFeedback({ tone: "forest", code: "CAMPAIGN_CREATED", msg: `Created preview campaign ${created.id} (${newZone}).` });
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-14">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10 pb-6 border-b-2 border-[#1d4a36]">
        <div>
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[#4a554e] mb-2">
            Engine 2 · NGOs &amp; Volunteer Clubs
          </p>
          <h1 className="font-display text-4xl md:text-5xl font-extrabold uppercase text-[#1d4a36]">
            Field Aid Anti-Duplication Lock
          </h1>
        </div>
        {!user && (
          <Link href="/login" className="btn-primary px-5 py-2.5 text-xs font-bold uppercase tracking-wider">
            Sign in to claim quota
          </Link>
        )}
      </div>

      {feedback && (
        <div
          className={`mb-8 p-5 border-l-4 flex flex-col md:flex-row md:items-center justify-between gap-4 ${
            feedback.tone === "crimson"
              ? "border-[#972828] bg-[#f9ecec] text-[#972828]"
              : "border-[#255d44] bg-[#f5eed6] text-[#1d4a36]"
          }`}
        >
          <div>
            <div className="font-mono text-xs font-bold uppercase tracking-wider mb-1">{feedback.code}</div>
            <div className="text-sm font-medium">{feedback.msg}</div>
          </div>
          {feedback.suggestedId && (
            <button
              type="button"
              onClick={() => {
                setSelectedId(feedback.suggestedId!);
                setFeedback(null);
              }}
              className="btn-danger shrink-0 px-4 py-2 text-xs font-bold uppercase tracking-wider"
            >
              Redirect to {feedback.suggestedZone} ({feedback.suggestedPct}% covered)
            </button>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-7 space-y-6">
          {campaigns.map((camp) => {
            const claimed = camp.claimedQty ?? 0;
            const target = camp.targetQty ?? 1;
            const pct = Math.min(100, Math.round((claimed / target) * 100));
            const low = pct < 30;
            return (
              <div key={camp.id} className="panel-flat border-2 border-[#1d4a36] p-7">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <h2 className="font-display text-2xl font-bold uppercase text-[#1d4a36]">{camp.title}</h2>
                  <StatusTag
                    label={low ? `${pct}% · Critical Gap` : `${pct}% Covered`}
                    tone={low ? "crimson" : "forest"}
                  />
                </div>
                <div className="font-mono text-xs text-[#4a554e] mb-4">
                  {camp.id} · {camp.zoneId} · {camp.startDate} → {camp.endDate}
                </div>
                <div className="w-full h-4 bg-[#f5eed6] border border-[#1d4a36] mb-2">
                  <div
                    className="h-full transition-all"
                    style={{
                      width: `${pct}%`,
                      backgroundColor: low ? "#972828" : "#255d44",
                    }}
                  />
                </div>
                <div className="flex justify-between text-xs font-bold uppercase tracking-wider text-[#1d4a36]">
                  <span>{claimed} kits claimed</span>
                  <span>{target - claimed} remaining of {target}</span>
                </div>
              </div>
            );
          })}
        </div>

        <div className="lg:col-span-5 space-y-8">
          <form onSubmit={handleClaim} className="panel-flat border-2 border-[#1d4a36] p-7 space-y-5">
            <h2 className="font-display text-xl font-bold uppercase text-[#1d4a36] pb-3 border-b border-[#c9c1a7]">
              Claim Aid Quota
            </h2>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider mb-1.5">Ward Campaign</label>
              <select value={selectedId} onChange={(e) => setSelectedId(e.target.value)} className="input-flat">
                {campaigns.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.zoneId} — {c.title} ({c.claimedQty}/{c.targetQty})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider mb-1.5">Requested Kits</label>
              <input
                type="number"
                min={1}
                value={qty}
                onChange={(e) => setQty(Number(e.target.value))}
                className="input-flat"
                required
              />
            </div>

            <button type="submit" className="btn-primary w-full py-3.5 text-xs font-bold uppercase tracking-wider">
              Commit Quota Claim
            </button>

            <p className="text-xs text-[#4a554e] pt-2 border-t border-[#ddd6be]">
              Demo tip: Claiming <strong>150 kits</strong> on Ward 15 (400/500 claimed) triggers
              <code className="font-mono text-[#972828] ml-1">409 OVER_COVERAGE_BLOCK</code> and
              steers surplus to Ward 16.
            </p>
          </form>

          <form onSubmit={handleCreateCampaign} className="panel-cream border-2 border-[#1d4a36] p-7 space-y-4">
            <h2 className="font-display text-lg font-bold uppercase text-[#1d4a36] pb-2 border-b border-[#b9b196]">
              Launch New Ward Campaign
            </h2>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider mb-1">Zone</label>
              <select value={newZone} onChange={(e) => setNewZone(e.target.value)} className="input-flat">
                {SEED_ZONES.map((z) => (
                  <option key={z.zoneId} value={z.zoneId}>{z.zoneId} — {z.segmentLabel}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider mb-1">Campaign Title</label>
              <input value={newTitle} onChange={(e) => setNewTitle(e.target.value)} className="input-flat" required />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider mb-1">Target Kits</label>
              <input type="number" min={10} value={newTarget} onChange={(e) => setNewTarget(Number(e.target.value))} className="input-flat" required />
            </div>
            <button type="submit" className="btn-secondary w-full py-2.5 text-xs font-bold uppercase tracking-wider">
              Create Campaign
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
