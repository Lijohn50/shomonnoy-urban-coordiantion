"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/lib/auth";
import { API_BASE, SEED_INTERVENTIONS, SEED_ZONES } from "@/lib/mockData";
import { Intervention, Priority, Zone } from "@/lib/types";
import StatusTag from "@/components/StatusTag";

export default function RoadWorksPage() {
  const { user, apiMode } = useAuth();
  const [zones, setZones] = useState<Zone[]>(SEED_ZONES);
  const [digs, setDigs] = useState<Intervention[]>(
    SEED_INTERVENTIONS.filter((i) => i.module === "ROAD_DIG")
  );
  const [zoneId, setZoneId] = useState("W15-S01");
  const [title, setTitle] = useState("Underground Cable Trench");
  const [description, setDescription] = useState("Scheduled conduit installation");
  const [startDate, setStartDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [endDate, setEndDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 4);
    return d.toISOString().slice(0, 10);
  });
  const [priority, setPriority] = useState<Priority>("ROUTINE");
  const [repairBond, setRepairBond] = useState(false);

  // Moratorium control state (CENTRAL_COORDINATOR)
  const [morZoneId, setMorZoneId] = useState("W15-S02");
  const [morDays, setMorDays] = useState(180);

  const [feedback, setFeedback] = useState<{ tone: "crimson" | "forest"; code: string; msg: string } | null>(null);
  const [selectedForMerge, setSelectedForMerge] = useState<string[]>([]);

  useEffect(() => {
    if (!user || apiMode !== "live") return;
    const headers = { Authorization: `Bearer ${user.token}` };
    Promise.all([
      fetch(`${API_BASE}/api/v1/zones`, { headers }).then((r) => (r.ok ? r.json() : null)),
      fetch(`${API_BASE}/api/v1/interventions?module=ROAD_DIG`, { headers }).then((r) => (r.ok ? r.json() : null)),
    ])
      .then(([z, d]) => {
        if (z) setZones(z);
        if (d) setDigs(d);
      })
      .catch(() => {});
  }, [user, apiMode]);

  const handleRequestDig = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    if (!user) {
      setFeedback({ tone: "crimson", code: "AUTH_REQUIRED", msg: "Sign in first to submit a road-dig permit." });
      return;
    }

    if (apiMode === "live") {
      try {
        const res = await fetch(`${API_BASE}/api/v1/interventions/dig`, {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${user.token}` },
          body: JSON.stringify({ zoneId, title, description, startDate, endDate, priority, repairBondAttached: repairBond }),
        });
        const data = await res.json();
        if (!res.ok) {
          setFeedback({ tone: "crimson", code: data.errorCode || `HTTP ${res.status}`, msg: data.message });
          return;
        }
        setDigs((prev) => [data, ...prev]);
        setFeedback({ tone: "forest", code: "APPROVED", msg: `Permit ${data.id} approved and sealed in SHA-256 chain.` });
        return;
      } catch {}
    }

    const today = new Date().toISOString().slice(0, 10);
    const zone = zones.find((z) => z.zoneId === zoneId);
    const inMoratorium = Boolean(zone?.moratoriumUntil && startDate <= zone.moratoriumUntil && zone.moratoriumUntil >= today);
    if (inMoratorium && priority === "ROUTINE") {
      setFeedback({
        tone: "crimson",
        code: "HTTP 409 · MORATORIUM_BLOCK",
        msg: `${zoneId} is protected under post-paving moratorium until ${zone?.moratoriumUntil}. Switch to EMERGENCY with a repair bond for urgent leaks.`,
      });
      return;
    }
    if (inMoratorium && priority === "EMERGENCY" && !repairBond) {
      setFeedback({
        tone: "crimson",
        code: "HTTP 400 · REPAIR_BOND_REQUIRED",
        msg: "Emergency moratorium override requires a repair bond attachment.",
      });
      return;
    }
    const overlap = digs.find(
      (d) =>
        d.zoneId === zoneId &&
        d.status !== "COMPLETED" &&
        d.tenantId !== user.tenantId &&
        d.startDate <= endDate &&
        d.endDate >= startDate
    );
    if (overlap && priority === "ROUTINE") {
      setFeedback({
        tone: "crimson",
        code: "HTTP 409 · COLLISION_DETECTED",
        msg: `Overlaps ${overlap.id} (${overlap.tenantId}) from ${overlap.startDate} to ${overlap.endDate}. Select both rows to execute a Joint-Trench Merge.`,
      });
      return;
    }
    const created: Intervention = {
      id: `DIG-${Math.random().toString(36).slice(2, 7).toUpperCase()}`,
      tenantId: user.tenantId,
      module: "ROAD_DIG",
      zoneId,
      title,
      description,
      startDate,
      endDate,
      priority,
      repairBondAttached: repairBond,
      status: "APPROVED",
    };
    setDigs((prev) => [created, ...prev]);
    setFeedback({
      tone: "forest",
      code: inMoratorium ? "EMERGENCY_OVERRIDE_SEALED" : "APPROVED",
      msg: `Permit ${created.id} created in preview mode.`,
    });
  };

  const handleSetMoratorium = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (user.role !== "CENTRAL_COORDINATOR") {
      setFeedback({
        tone: "crimson",
        code: "HTTP 403 · FORBIDDEN",
        msg: "Only CENTRAL_COORDINATOR (City Corp) can update post-paving moratoriums.",
      });
      return;
    }
    const pavedAt = new Date().toISOString().slice(0, 10);
    const untilDate = new Date();
    untilDate.setDate(untilDate.getDate() + morDays);
    const untilStr = untilDate.toISOString().slice(0, 10);

    if (apiMode === "live") {
      const res = await fetch(`${API_BASE}/api/v1/zones/${morZoneId}/moratorium`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${user.token}` },
        body: JSON.stringify({ pavedAt, moratoriumDays: morDays }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ tone: "crimson", code: data.errorCode || `HTTP ${res.status}`, msg: data.message });
        return;
      }
      setZones((prev) => prev.map((z) => (z.zoneId === data.zoneId ? data : z)));
      setFeedback({ tone: "forest", code: "MORATORIUM_UPDATED", msg: `${morZoneId} locked until ${data.moratoriumUntil || untilStr}.` });
      return;
    }
    setZones((prev) =>
      prev.map((z) => (z.zoneId === morZoneId ? { ...z, pavedAt, moratoriumDays: morDays, moratoriumUntil: untilStr } : z))
    );
    setFeedback({ tone: "forest", code: "MORATORIUM_UPDATED", msg: `${morZoneId} locked for ${morDays} days (until ${untilStr}).` });
  };

  const handleMerge = async () => {
    if (selectedForMerge.length < 2) return;
    if (apiMode === "live" && user) {
      const res = await fetch(`${API_BASE}/api/v1/interventions/merge`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${user.token}` },
        body: JSON.stringify({ interventionIds: selectedForMerge }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ tone: "crimson", code: data.errorCode || "MERGE_FAILED", msg: data.message });
        return;
      }
      setDigs((prev) =>
        prev.map((d) => (selectedForMerge.includes(d.id) ? { ...d, status: "MERGED", jointGroupId: data.jointGroupId } : d))
      );
      setFeedback({
        tone: "forest",
        code: `MERGED · ${data.jointGroupId}`,
        msg: `Joint-Trench merge complete. Estimated ${data.roadClosureDaysSaved} road-closure day(s) saved.`,
      });
      setSelectedForMerge([]);
      return;
    }
    const groupId = `JT-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
    setDigs((prev) =>
      prev.map((d) => (selectedForMerge.includes(d.id) ? { ...d, status: "MERGED", jointGroupId: groupId } : d))
    );
    setFeedback({
      tone: "forest",
      code: `MERGED · ${groupId}`,
      msg: `Combined ${selectedForMerge.length} permits into one shared trench window.`,
    });
    setSelectedForMerge([]);
  };

  const handleComplete = async (dig: Intervention) => {
    if (!user) return;
    if (apiMode === "live") {
      const res = await fetch(`${API_BASE}/api/v1/interventions/${dig.id}/complete`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${user.token}` },
      });
      if (!res.ok) {
        const err = await res.json();
        setFeedback({ tone: "crimson", code: err.errorCode || `HTTP ${res.status}`, msg: err.message });
        return;
      }
      const updated = await res.json();
      setDigs((prev) => prev.map((d) => (d.id === updated.id ? updated : d)));
      setFeedback({ tone: "forest", code: "COMPLETED", msg: `${dig.id} marked completed and sealed in audit chain.` });
      return;
    }
    if (dig.tenantId !== user.tenantId && user.role !== "CENTRAL_COORDINATOR") {
      setFeedback({ tone: "crimson", code: "HTTP 403 · CROSS_TENANT_FORBIDDEN", msg: "Cannot complete another tenant's permit." });
      return;
    }
    setDigs((prev) => prev.map((d) => (d.id === dig.id ? { ...d, status: "COMPLETED" } : d)));
    setFeedback({ tone: "forest", code: "COMPLETED", msg: `${dig.id} marked completed.` });
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-14">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10 pb-6 border-b-2 border-[#1d4a36]">
        <div>
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[#4a554e] mb-2">
            Engine 1 · Utilities ↔ City Corporation
          </p>
          <h1 className="font-display text-4xl md:text-5xl font-extrabold uppercase text-[#1d4a36]">
            Road-Dig Mutex &amp; Moratorium
          </h1>
        </div>
        {!user && (
          <Link href="/login" className="btn-primary px-5 py-2.5 text-xs font-bold uppercase tracking-wider">
            Sign in to submit permits
          </Link>
        )}
      </div>

      {feedback && (
        <div
          className={`mb-8 p-5 border-l-4 ${
            feedback.tone === "crimson"
              ? "border-[#972828] bg-[#f9ecec] text-[#972828]"
              : "border-[#255d44] bg-[#f5eed6] text-[#1d4a36]"
          }`}
        >
          <div className="font-mono text-xs font-bold uppercase tracking-wider mb-1">{feedback.code}</div>
          <div className="text-sm font-medium">{feedback.msg}</div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5 space-y-8">
          <form onSubmit={handleRequestDig} className="panel-flat border-2 border-[#1d4a36] p-7 space-y-5">
            <h2 className="font-display text-xl font-bold uppercase text-[#1d4a36] pb-3 border-b border-[#c9c1a7]">
              Request Excavation Permit
            </h2>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider mb-1.5">Corridor Segment</label>
              <select value={zoneId} onChange={(e) => setZoneId(e.target.value)} className="input-flat">
                {zones.map((z) => (
                  <option key={z.zoneId} value={z.zoneId}>
                    {z.zoneId} — {z.segmentLabel}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider mb-1.5">Title</label>
              <input value={title} onChange={(e) => setTitle(e.target.value)} className="input-flat" required />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider mb-1.5">Start Date</label>
                <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="input-flat" required />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider mb-1.5">End Date</label>
                <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="input-flat" required />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider mb-1.5">Priority</label>
              <select value={priority} onChange={(e) => setPriority(e.target.value as Priority)} className="input-flat">
                <option value="ROUTINE">ROUTINE</option>
                <option value="EMERGENCY">EMERGENCY (Moratorium bypass)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider mb-1.5">Reason / Description</label>
              <input value={description} onChange={(e) => setDescription(e.target.value)} className="input-flat" />
            </div>

            <label className="flex items-center gap-2.5 text-sm font-medium text-[#1d4a36]">
              <input
                type="checkbox"
                checked={repairBond}
                onChange={(e) => setRepairBond(e.target.checked)}
                className="w-4 h-4 accent-[#1d4a36]"
              />
              Repair bond attached (required for emergency override)
            </label>

            <button type="submit" className="btn-primary w-full py-3.5 text-xs font-bold uppercase tracking-wider">
              Submit Permit Request
            </button>
          </form>

          {/* Coordinator Moratorium Control */}
          <form onSubmit={handleSetMoratorium} className="panel-cream border-2 border-[#1d4a36] p-7 space-y-4">
            <h2 className="font-display text-lg font-bold uppercase text-[#1d4a36] pb-2 border-b border-[#b9b196]">
              Set Paving Moratorium (City Corp)
            </h2>
            <div className="grid grid-cols-3 gap-3">
              <div className="col-span-2">
                <label className="block text-xs font-bold uppercase tracking-wider mb-1">Segment</label>
                <select value={morZoneId} onChange={(e) => setMorZoneId(e.target.value)} className="input-flat">
                  {zones.map((z) => (
                    <option key={z.zoneId} value={z.zoneId}>{z.zoneId}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider mb-1">Days</label>
                <input type="number" min={0} max={730} value={morDays} onChange={(e) => setMorDays(Number(e.target.value))} className="input-flat" />
              </div>
            </div>
            <button type="submit" className="btn-secondary w-full py-2.5 text-xs font-bold uppercase tracking-wider">
              Apply Moratorium Lock
            </button>
          </form>
        </div>

        <div className="lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-4 bg-[#1d4a36] text-[#faf4df] px-5 py-3.5">
            <h2 className="font-display text-base font-bold uppercase tracking-wider">
              Scheduled &amp; Active Excavations ({digs.length})
            </h2>
            {selectedForMerge.length >= 2 && (
              <button
                type="button"
                onClick={handleMerge}
                className="btn-accent px-4 py-1.5 text-xs font-bold uppercase tracking-wider"
              >
                Merge Joint Trench ({selectedForMerge.length})
              </button>
            )}
          </div>

          <div className="divide-y divide-[#c9c1a7] border-x-2 border-b-2 border-[#1d4a36] bg-white">
            {digs.map((dig) => {
              const checked = selectedForMerge.includes(dig.id);
              return (
                <div key={dig.id} className="p-6 flex items-start gap-4 hover:bg-[#fcf9ef]">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() =>
                      setSelectedForMerge((prev) =>
                        checked ? prev.filter((id) => id !== dig.id) : [...prev, dig.id]
                      )
                    }
                    className="mt-1 w-4 h-4 accent-[#1d4a36]"
                    aria-label={`Select ${dig.id}`}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                      <span className="font-bold text-base text-[#1d4a36]">{dig.title}</span>
                      <StatusTag
                        label={dig.jointGroupId ? `MERGED · ${dig.jointGroupId}` : dig.status}
                        tone={
                          dig.status === "COMPLETED"
                            ? "sand"
                            : dig.status === "MERGED"
                            ? "lime"
                            : dig.priority === "EMERGENCY"
                            ? "crimson"
                            : "ochre"
                        }
                      />
                    </div>
                    <div className="font-mono text-xs text-[#4a554e] mb-2">
                      {dig.id} · {dig.zoneId} · {dig.tenantId} · {dig.startDate} → {dig.endDate}
                    </div>
                    {dig.description && <p className="text-sm text-[#4a554e] mb-3">{dig.description}</p>}
                    {user && dig.status !== "COMPLETED" && (
                      <button
                        type="button"
                        onClick={() => handleComplete(dig)}
                        className="px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider border border-[#1d4a36] text-[#1d4a36] hover:bg-[#1d4a36] hover:text-[#faf4df] transition-colors"
                      >
                        Mark Completed
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
