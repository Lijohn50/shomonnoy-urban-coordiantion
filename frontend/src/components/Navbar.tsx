"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/lib/auth";
import { useEffect, useState } from "react";
import { API_BASE, SEED_ALERTS } from "@/lib/mockData";

const NAV_LINKS = [
  { href: "/public-map", label: "Public Map" },
  { href: "/road-works", label: "Road Works" },
  { href: "/field-aid", label: "Field Aid" },
  { href: "/alerts", label: "Alerts" },
  { href: "/audit", label: "Audit Chain" },
  { href: "/docs", label: "Docs" },
];

export default function Navbar() {
  const pathname = usePathname();
  const { user, logout, apiMode } = useAuth();
  const [pendingAlerts, setPendingAlerts] = useState<number>(
    SEED_ALERTS.filter((a) => a.status === "PENDING").length
  );

  useEffect(() => {
    if (!user || apiMode !== "live") return;
    fetch(`${API_BASE}/api/v1/alerts/unread-count`, {
      headers: { Authorization: `Bearer ${user.token}` },
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (typeof d?.pendingCount === "number") setPendingAlerts(d.pendingCount);
      })
      .catch(() => {});
  }, [user, apiMode, pathname]);

  return (
    <header className="sticky top-0 z-40 bg-[#1d4a36] text-[#faf4df] border-b-2 border-[#255d44]">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-6">
        <Link href="/" className="flex items-baseline gap-2 shrink-0">
          <span className="font-display text-2xl font-extrabold tracking-tight text-[#faf4df]">
            SOMONNOY
          </span>
          <span className="text-sm text-[#b3f426] font-bold">সমন্বয়</span>
        </Link>

        <nav className="hidden md:flex items-center h-full">
          {NAV_LINKS.map((item) => {
            const active = pathname === item.href;
            const showCount = item.href === "/alerts" && pendingAlerts > 0;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`h-full flex items-center gap-2 px-4 text-sm font-semibold border-b-4 transition-colors ${
                  active
                    ? "border-[#b3f426] text-[#ffffff] bg-[#153728]"
                    : "border-transparent text-[#d4ded7] hover:text-[#ffffff] hover:bg-[#255d44]"
                }`}
              >
                <span>{item.label}</span>
                {showCount && (
                  <span className="px-1.5 py-0.5 text-[10px] font-mono font-bold bg-[#972828] text-white">
                    {pendingAlerts}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-4 shrink-0">
          {user ? (
            <>
              <div className="hidden lg:flex flex-col items-end leading-tight">
                <span className="text-xs font-bold text-[#faf4df]">{user.tenantName}</span>
                <span className="font-mono text-[10.5px] text-[#b3f426] uppercase">
                  {user.role.replace("_", " ")} · {apiMode === "live" ? "LIVE" : "PREVIEW"}
                </span>
              </div>
              <button
                onClick={logout}
                className="px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider border border-[#faf4df] text-[#faf4df] hover:bg-[#255d44] transition-colors"
              >
                Sign out
              </button>
            </>
          ) : (
            <Link
              href="/login"
              className="btn-accent px-4 py-2 text-xs font-bold uppercase tracking-wider"
            >
              Sign in
            </Link>
          )}
        </div>
      </div>

      {/* Mobile horizontal nav */}
      <nav className="md:hidden flex overflow-x-auto border-t border-[#255d44] px-3 bg-[#153728]">
        {NAV_LINKS.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`shrink-0 px-3 py-2.5 text-xs font-bold uppercase tracking-wider border-b-2 ${
                active ? "border-[#b3f426] text-white" : "border-transparent text-[#cbd5ce]"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
