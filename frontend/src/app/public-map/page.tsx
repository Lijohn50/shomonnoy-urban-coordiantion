"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { ExternalLink } from "lucide-react";
import { API_BASE, SEED_INTERVENTIONS, SEED_ZONES } from "@/lib/mockData";
import { Intervention, Zone } from "@/lib/types";
import StatusTag from "@/components/StatusTag";

const CorridorMap = dynamic(() => import("@/components/CorridorMap"), {
  ssr: false,
  loading: () => (
    <div className="h-[500px] border-2 border-[#1d4a36] bg-[#f5eed6] flex items-center justify-center text-sm text-[#4a554e]">
      Loading interactive corridor map...
    </div>
  ),
});

export default function PublicMapPage() {
  const [zones, setZones] = useState<Zone[]>(SEED_ZONES);
  const [interventions, setInterventions] = useState<Intervention[]>(SEED_INTERVENTIONS);
  const [selectedZoneId, setSelectedZoneId] = useState<string>("W15-S01");
  const [live, setLive] = useState(false);

  useEffect(() => {
    fetch(`${API_BASE}/api/v1/public/map`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.zones && data?.interventions) {
          setZones(data.zones);
          setInterventions(data.interventions);
          setLive(true);
        }
      })
      .catch(() => {});
  }, []);

  const today = new Date().toISOString().slice(0, 10);
  const selectedZone = zones.find((z) => z.zoneId === selectedZoneId) || zones[0];
  const zoneInterventions = interventions.filter((i) => i.zoneId === selectedZone?.zoneId);
  const inMoratorium = Boolean(selectedZone?.moratoriumUntil && selectedZone.moratoriumUntil >= today);

  return (
    <div className="max-w-7xl mx-auto px-6 py-14">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 pb-6 border-b-2 border-[#1d4a36]">
        <div>
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[#4a554e] mb-2">
            Engine 4 · Read-Only Transparency
          </p>
          <h1 className="font-display text-4xl md:text-5xl font-extrabold uppercase text-[#1d4a36]">
            Public Corridor Map
          </h1>
          <p className="text-[#4a554e] mt-2 max-w-2xl">
            Live status of active road digs, protected post-paving moratoriums, scheduled utility
            outages, and NGO support points across synthetic Dhaka Ward 15 &amp; Ward 16.
          </p>
        </div>
        <StatusTag
          label={live ? "Live API · Synthetic Data" : "Preview · Synthetic Data"}
          tone={live ? "lime" : "sand"}
        />
      </div>

      {/* Crisp Solid Legend */}
      <div className="flex flex-wrap gap-6 font-mono text-xs font-semibold uppercase tracking-wider text-[#1d4a36] mb-5">
        <span className="flex items-center gap-2">
          <i className="w-5 h-2 bg-[#972828] inline-block" /> Outage / Moratorium
        </span>
        <span className="flex items-center gap-2">
          <i className="w-5 h-2 bg-[#e4572c] inline-block" /> Active Road Dig
        </span>
        <span className="flex items-center gap-2">
          <i className="w-5 h-2 bg-[#1d4a36] inline-block" /> Joint-Trench Merged
        </span>
        <span className="flex items-center gap-2">
          <i className="w-5 h-2 bg-[#255d44] inline-block" /> Clear Corridor
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-6">
          <CorridorMap
            zones={zones}
            interventions={interventions}
            selectedZoneId={selectedZoneId}
            onSelectZone={setSelectedZoneId}
          />

          {/* Selected Corridor Details Panel */}
          {selectedZone && (
            <div className="border-2 border-[#1d4a36] bg-white">
              <div className="px-6 py-4 bg-[#1d4a36] text-[#faf4df] flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="font-mono text-xs text-[#b3f426]">{selectedZone.wardCode} · {selectedZone.zoneId}</div>
                  <h2 className="font-display text-2xl font-bold uppercase">{selectedZone.segmentLabel}</h2>
                </div>
                <StatusTag
                  label={inMoratorium ? `Locked until ${selectedZone.moratoriumUntil}` : "Open for Scheduling"}
                  tone={inMoratorium ? "crimson" : "lime"}
                />
              </div>
              <div className="p-6 space-y-5">
                <div className="grid grid-cols-3 gap-6 pb-5 border-b border-[#ddd6be]">
                  <div>
                    <div className="font-mono text-[11px] uppercase text-[#4a554e]">Last Paved</div>
                    <div className="font-bold text-base mt-1">{selectedZone.pavedAt || "N/A"}</div>
                  </div>
                  <div>
                    <div className="font-mono text-[11px] uppercase text-[#4a554e]">Risk Score</div>
                    <div className="font-bold text-base mt-1">{selectedZone.riskScore} / 100</div>
                  </div>
                  <div>
                    <div className="font-mono text-[11px] uppercase text-[#4a554e]">Active Records</div>
                    <div className="font-bold text-base mt-1">{zoneInterventions.length}</div>
                  </div>
                </div>

                {zoneInterventions.length === 0 ? (
                  <p className="text-sm text-[#4a554e]">No active digs, outages, or NGO campaigns on this segment.</p>
                ) : (
                  <div className="space-y-3">
                    {zoneInterventions.map((i) => (
                      <div key={i.id} className="p-4 bg-[#faf4df] border border-[#c9c1a7] flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <div className="font-bold text-sm text-[#1d4a36]">{i.title}</div>
                          <div className="font-mono text-xs text-[#4a554e]">
                            {i.id} · {i.module.replace("_", " ")} · {i.startDate} → {i.endDate}
                          </div>
                        </div>
                        <StatusTag
                          label={i.status}
                          tone={i.priority === "EMERGENCY" ? "crimson" : i.status === "MERGED" ? "lime" : "forest"}
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-4 space-y-6">
          <div className="border-2 border-[#1d4a36] bg-white">
            <div className="px-5 py-3.5 bg-[#1d4a36] text-[#faf4df] font-display text-sm font-bold uppercase tracking-wider">
              Corridor Segments ({zones.length})
            </div>
            <div className="divide-y divide-[#c9c1a7]">
              {zones.map((z) => {
                const locked = Boolean(z.moratoriumUntil && z.moratoriumUntil >= today);
                const selected = selectedZoneId === z.zoneId;
                return (
                  <button
                    key={z.zoneId}
                    onClick={() => setSelectedZoneId(z.zoneId)}
                    className={`w-full text-left px-5 py-4 transition-colors ${
                      selected
                        ? "bg-[#f5eed6] border-l-4 border-l-[#1d4a36]"
                        : "hover:bg-[#faf4df]"
                    }`}
                  >
                    <div className="font-bold text-sm text-[#1d4a36] mb-1.5">{z.segmentLabel}</div>
                    <div className="flex items-center justify-between text-xs text-[#4a554e]">
                      <span className="font-mono">{z.zoneId}</span>
                      <StatusTag label={locked ? "Moratorium" : "Open"} tone={locked ? "crimson" : "forest"} />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="border-2 border-[#1d4a36] bg-[#f5eed6] p-6">
            <h2 className="font-display text-lg font-bold uppercase text-[#1d4a36] mb-2">
              Report a Civic Complaint
            </h2>
            <p className="text-xs text-[#4a554e] mb-4 leading-relaxed">
              Somonnoy does not duplicate citizen complaint intake. Use official national portals:
            </p>
            <div className="space-y-2.5">
              {[
                { label: "Amar Dhaka (DNCC)", href: "https://dncc.gov.bd/" },
                { label: "National Helpline 333", href: "https://a2i.gov.bd/" },
                { label: "Cabinet Division GRS", href: "https://grs.gov.bd/" },
              ].map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between px-4 py-2.5 bg-white border border-[#1d4a36] text-xs font-bold uppercase tracking-wider text-[#1d4a36] hover:bg-[#1d4a36] hover:text-[#faf4df] transition-colors"
                >
                  {link.label}
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
