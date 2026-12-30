"use client";

import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Intervention, Zone } from "@/lib/types";

interface CorridorMapProps {
  zones: Zone[];
  interventions: Intervention[];
  selectedZoneId?: string | null;
  onSelectZone?: (zoneId: string) => void;
  height?: string;
}

export default function CorridorMap({
  zones,
  interventions,
  selectedZoneId,
  onSelectZone,
  height = "500px",
}: CorridorMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    const map = L.map(containerRef.current, {
      center: [23.749, 90.382],
      zoom: 15,
      scrollWheelZoom: false,
    });
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
      maxZoom: 19,
    }).addTo(map);
    layerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const group = layerRef.current;
    if (!group) return;
    group.clearLayers();

    const today = new Date().toISOString().slice(0, 10);

    zones.forEach((zone) => {
      let coords: [number, number][] = [];
      try {
        coords = JSON.parse(zone.coordinatesJson);
      } catch {
        return;
      }
      if (coords.length < 2) return;

      const zoneInts = interventions.filter((i) => i.zoneId === zone.zoneId);
      const hasOutage = zoneInts.some((i) => i.module === "UTILITY_SHUTDOWN");
      const hasMerged = zoneInts.some((i) => i.status === "MERGED");
      const hasDig = zoneInts.some((i) => i.module === "ROAD_DIG");
      const inMoratorium = Boolean(zone.moratoriumUntil && zone.moratoriumUntil >= today);

      let color = "#255d44"; // Zuppo forest green (open/clear)
      let statusLabel = "Clear Corridor";
      if (hasOutage || inMoratorium) {
        color = "#972828"; // user-requested red
        statusLabel = hasOutage
          ? "Active Outage / Impact Alert"
          : `Protected Moratorium (until ${zone.moratoriumUntil})`;
      } else if (hasMerged) {
        color = "#1d4a36"; // Zuppo ultra-deep green
        statusLabel = "Joint-Trench Merged";
      } else if (hasDig) {
        color = "#e4572c"; // Zuppo vermillion
        statusLabel = "Active Road Dig";
      }

      const isSelected = selectedZoneId === zone.zoneId;
      const line = L.polyline(coords, {
        color,
        weight: isSelected ? 12 : 8,
        opacity: 0.94,
      }).addTo(group);

      line.bindPopup(
        `<div style="font-family:Inter,sans-serif;min-width:200px;color:#1d4a36">
          <div style="font-weight:700;font-size:14px;margin-bottom:3px">${zone.segmentLabel}</div>
          <div style="font-size:11px;color:#4a554e;margin-bottom:6px">${zone.wardCode} · ${zone.zoneId}</div>
          <div style="font-size:12px;font-weight:700;color:${color};margin-bottom:4px">${statusLabel}</div>
          <div style="font-size:11px;color:#1d4a36">Records: ${zoneInts.length} · Risk: ${zone.riskScore}/100</div>
        </div>`
      );

      line.on("click", () => {
        if (onSelectZone) onSelectZone(zone.zoneId);
      });
    });
  }, [zones, interventions, selectedZoneId, onSelectZone]);

  return (
    <div
      ref={containerRef}
      style={{ height, width: "100%" }}
      className="border-2 border-[#1d4a36] bg-[#f5eed6] z-0"
    />
  );
}
