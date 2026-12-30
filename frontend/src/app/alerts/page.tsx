"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/lib/auth";
import { API_BASE, SEED_ALERTS, SEED_ZONES } from "@/lib/mockData";
import { CrossTenantAlert, Priority } from "@/lib/types";
import StatusTag from "@/components/StatusTag";

export default function AlertsPage() {
  const { user, apiMode } = useAuth();
  const [alerts, setAlerts] = useState<CrossTenantAlert[]>(SEED_ALERTS);
  const [zoneId, setZoneId] = useState("W16-S01");
  const [title, setTitle] = useState("Scheduled Water Main Isolation");
  const [priority, setPriority] = useState<Priority>("EMERGENCY");
  const [message, setMessage] = useState<{ tone: "forest" | "crimson"; text: string } | null>(null);

  useEffect(() => {
    if (!user || apiMode !== "live") return;
    fetch(`${API_BASE}/api/v1/alerts`, {
      headers: { Authorization: `Bearer ${user.token}` },
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d) setAlerts(d);
      })
      .catch(() => {});
  }, [user, apiMode]);

  const handlePublishShutdown = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    if (!user) {
      setMessage({ tone: "crimson", text: "Sign in as WASA, DESCO, or Coordinator to publish a shutdown." });
      return;
    }
    const today = new Date().toISOString().slice(0, 10);
    const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);

    if (apiMode === "live") {
      const res = await fetch(`${API_BASE}/api/v1/interventions/shutdown`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${user.token}` },
        body: JSON.stringify({ zoneId, title, description: "Dispatched via Impact Bus", startDate: today, endDate: tomorrow, priority }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage({ tone: "crimson", text: data.message || "Unable to publish shutdown." });
        return;
      }
      if (data.alerts) setAlerts((prev) => [...data.alerts, ...prev]);
      setMessage({ tone: "forest", text: `Dispatched ${data.alertsDispatched} cross-tenant alert(s) to NGO tenants.` });
      return;
    }

    const newAlert: CrossTenantAlert = {
      id: `ALT-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
      sourceInterventionId: `OUT-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
      targetTenantId: "T-NGO-A",
      zoneId,
      alertType: priority === "EMERGENCY" ? "EMERGENCY_OUTAGE" : "SCHEDULED_OUTAGE",
      message: `${title} (${today} to ${tomorrow}) affects ${zoneId}. Prepare emergency support.`,
      status: "PENDING",
      createdAtUtc: new Date().toISOString(),
    };
    setAlerts((prev) => [newAlert, ...prev]);
    setMessage({ tone: "forest", text: "Preview alert dispatched to NGO Alpha Mock." });
  };

  const handleTransition = async (alertId: string, action: "accept" | "resolve") => {
    if (!user) return;
    if (apiMode === "live") {
      const res = await fetch(`${API_BASE}/api/v1/alerts/${alertId}/${action}`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${user.token}` },
      });
      if (!res.ok) {
        const err = await res.json();
        setMessage({ tone: "crimson", text: err.message || "Cross-tenant action blocked (HTTP 403)." });
        return;
      }
      const updated = await res.json();
      setAlerts((prev) => prev.map((a) => (a.id === updated.id ? updated : a)));
      setMessage({ tone: "forest", text: `Alert ${alertId} marked ${updated.status}.` });
      return;
    }
    const nextStatus = action === "accept" ? "ACCEPTED" : "RESOLVED";
    setAlerts((prev) =>
      prev.map((a) => (a.id === alertId ? { ...a, status: nextStatus, acceptedByUserId: user.userId } : a))
    );
    setMessage({ tone: "forest", text: `Alert ${alertId} marked ${nextStatus}.` });
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-14">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10 pb-6 border-b-2 border-[#1d4a36]">
        <div>
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[#4a554e] mb-2">
            Engine 3 · Utility Shutdown → NGO Response
          </p>
          <h1 className="font-display text-4xl md:text-5xl font-extrabold uppercase text-[#1d4a36]">
            Cross-Tenant Impact Alerts
          </h1>
        </div>
        {!user && (
          <Link href="/login" className="btn-primary px-5 py-2.5 text-xs font-bold uppercase tracking-wider">
            Sign in to act
          </Link>
        )}
      </div>

      {message && (
        <div
          className={`mb-8 p-4 border-l-4 text-sm font-semibold ${
            message.tone === "crimson"
              ? "border-[#972828] bg-[#f9ecec] text-[#972828]"
              : "border-[#255d44] bg-[#f5eed6] text-[#1d4a36]"
          }`}
        >
          {message.text}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <form onSubmit={handlePublishShutdown} className="lg:col-span-5 panel-flat border-2 border-[#1d4a36] p-7 space-y-5 h-fit">
          <h2 className="font-display text-xl font-bold uppercase text-[#1d4a36] pb-3 border-b border-[#c9c1a7]">
            Publish Utility Shutdown
          </h2>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider mb-1.5">Affected Zone</label>
            <select value={zoneId} onChange={(e) => setZoneId(e.target.value)} className="input-flat">
              {SEED_ZONES.map((z) => (
                <option key={z.zoneId} value={z.zoneId}>
                  {z.zoneId} — {z.segmentLabel}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider mb-1.5">Outage Notice</label>
            <input value={title} onChange={(e) => setTitle(e.target.value)} className="input-flat" required />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider mb-1.5">Severity</label>
            <select value={priority} onChange={(e) => setPriority(e.target.value as Priority)} className="input-flat">
              <option value="EMERGENCY">EMERGENCY_OUTAGE</option>
              <option value="ROUTINE">SCHEDULED_OUTAGE</option>
            </select>
          </div>
          <button type="submit" className="btn-danger w-full py-3.5 text-xs font-bold uppercase tracking-wider">
            Publish &amp; Dispatch NGO Alerts
          </button>
        </form>

        <div className="lg:col-span-7 space-y-4">
          <div className="bg-[#1d4a36] text-[#faf4df] px-5 py-3.5 font-display text-base font-bold uppercase tracking-wider">
            Operational Alert Queue ({alerts.length})
          </div>
          <div className="space-y-4">
            {alerts.map((alert) => (
              <div key={alert.id} className="panel-flat border-2 border-[#1d4a36] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                <div>
                  <div className="flex flex-wrap items-center gap-2.5 mb-2">
                    <StatusTag
                      label={alert.alertType.replace("_", " ")}
                      tone={alert.alertType.includes("EMERGENCY") ? "crimson" : "ochre"}
                    />
                    <StatusTag
                      label={alert.status}
                      tone={alert.status === "RESOLVED" ? "sand" : alert.status === "ACCEPTED" ? "lime" : "forest"}
                    />
                  </div>
                  <p className="text-sm font-semibold text-[#1d4a36] mb-1">{alert.message}</p>
                  <div className="font-mono text-xs text-[#4a554e]">
                    {alert.id} · Target: {alert.targetTenantId} · Zone: {alert.zoneId}
                  </div>
                </div>
                {user && alert.status === "PENDING" && (
                  <button
                    onClick={() => handleTransition(alert.id, "accept")}
                    className="btn-primary shrink-0 px-4 py-2.5 text-xs font-bold uppercase tracking-wider"
                  >
                    Accept &amp; Deploy
                  </button>
                )}
                {user && alert.status === "ACCEPTED" && (
                  <button
                    onClick={() => handleTransition(alert.id, "resolve")}
                    className="btn-secondary shrink-0 px-4 py-2.5 text-xs font-bold uppercase tracking-wider"
                  >
                    Mark Resolved
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
