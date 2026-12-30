import Link from "next/link";
import { ArrowRight, Lock, Layers, Bell, ShieldCheck } from "lucide-react";

export default function HomePage() {
  return (
    <div>
      {/* Hero — Zuppo deep botanical green #1d4a36, zero gradients */}
      <section className="bg-[#1d4a36] text-[#faf4df] border-b-2 border-[#255d44]">
        <div className="max-w-7xl mx-auto px-6 py-24 md:py-32">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#b3f426] mb-6">
            SEU CS Spark 2026 · Domain C · SDG 17.16 / 17.17
          </p>
          <h1 className="font-display text-5xl md:text-7xl font-extrabold uppercase tracking-tight leading-[0.98] max-w-5xl mb-8">
            One Execution Lock for City Works, Utilities &amp; Relief.
          </h1>
          <p className="text-lg md:text-xl text-[#d9e2dc] max-w-2xl leading-relaxed mb-12">
            Amar Dhaka handles complaints. NGOAB handles registration. NSDI-BD hosts static maps.
            Somonnoy sits between them — stopping blind road cuts, duplicate field aid, and
            unannounced utility outage impacts.
          </p>
          <div className="flex flex-wrap gap-4">
            <Link
              href="/public-map"
              className="btn-accent inline-flex items-center gap-2 px-7 py-4 text-sm font-bold uppercase tracking-wider"
            >
              Open Public Map
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center gap-2 px-7 py-4 text-sm font-bold uppercase tracking-wider border border-[#faf4df] text-[#faf4df] hover:bg-[#255d44] transition-colors"
            >
              Demo Workspace
            </Link>
          </div>
        </div>
      </section>

      {/* Bold solid Forest Green stats bar */}
      <section className="bg-[#255d44] text-[#faf4df] border-b-2 border-[#1d4a36]">
        <div className="max-w-7xl mx-auto px-6 py-12 grid grid-cols-2 md:grid-cols-4 gap-10">
          <div>
            <div className="font-display text-4xl font-extrabold text-[#b3f426]">180 DAYS</div>
            <div className="text-sm text-[#e3ebe5] mt-1">Post-paving moratorium lock</div>
          </div>
          <div>
            <div className="font-display text-4xl font-extrabold text-[#faf4df]">HTTP 409</div>
            <div className="text-sm text-[#e3ebe5] mt-1">Deterministic conflict rejection</div>
          </div>
          <div>
            <div className="font-display text-4xl font-extrabold text-[#b3f426]">4 ROLES</div>
            <div className="text-sm text-[#e3ebe5] mt-1">Multi-tenant JWT isolation</div>
          </div>
          <div>
            <div className="font-display text-4xl font-extrabold text-[#faf4df]">SHA-256</div>
            <div className="text-sm text-[#e3ebe5] mt-1">Tamper-evident audit chain</div>
          </div>
        </div>
      </section>

      {/* Four Core Engines */}
      <section className="max-w-7xl mx-auto px-6 py-24">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14 pb-6 border-b-2 border-[#1d4a36]">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[#4a554e] mb-2">
              System Architecture
            </p>
            <h2 className="font-display text-4xl md:text-5xl font-extrabold uppercase text-[#1d4a36]">
              Four Engines. One Shared API.
            </h2>
          </div>
          <Link href="/docs" className="text-sm font-bold text-[#255d44] underline underline-offset-4 hover:text-[#1d4a36]">
            Read /docs &amp; credentials
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <Link href="/road-works" className="panel-flat p-10 hover:bg-[#f5eed6] hover:border-[#1d4a36] transition-colors group">
            <Lock className="w-7 h-7 text-[#972828] mb-5" />
            <h3 className="font-display text-2xl font-bold uppercase text-[#1d4a36] mb-3 group-hover:underline">
              Road-Dig Mutex &amp; Moratorium
            </h3>
            <p className="text-[#4a554e] leading-relaxed mb-6">
              Blocks routine excavations during post-paving cooldowns, flags overlapping dates
              across utilities, merges Joint Trenches, and logs bonded emergency overrides.
            </p>
            <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#255d44]">
              Open Road Works →
            </span>
          </Link>

          <Link href="/field-aid" className="panel-flat p-10 hover:bg-[#f5eed6] hover:border-[#1d4a36] transition-colors group">
            <Layers className="w-7 h-7 text-[#255d44] mb-5" />
            <h3 className="font-display text-2xl font-bold uppercase text-[#1d4a36] mb-3 group-hover:underline">
              Field Aid Anti-Duplication
            </h3>
            <p className="text-[#4a554e] leading-relaxed mb-6">
              Atomic ward quota checks prevent NGOs from double-serving visible wards. Over-claims
              automatically steer surplus kits toward the lowest-covered neighboring ward.
            </p>
            <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#255d44]">
              Open Field Aid →
            </span>
          </Link>

          <Link href="/alerts" className="panel-flat p-10 hover:bg-[#f5eed6] hover:border-[#1d4a36] transition-colors group">
            <Bell className="w-7 h-7 text-[#e4572c] mb-5" />
            <h3 className="font-display text-2xl font-bold uppercase text-[#1d4a36] mb-3 group-hover:underline">
              Cross-Tenant Impact Bus
            </h3>
            <p className="text-[#4a554e] leading-relaxed mb-6">
              When a utility publishes a scheduled or emergency shutdown, Somonnoy dispatches
              targeted operational alerts to active NGO clinics and relief camps in that ward.
            </p>
            <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#255d44]">
              Open Alerts →
            </span>
          </Link>

          <Link href="/audit" className="panel-flat p-10 hover:bg-[#f5eed6] hover:border-[#1d4a36] transition-colors group">
            <ShieldCheck className="w-7 h-7 text-[#1d4a36] mb-5" />
            <h3 className="font-display text-2xl font-bold uppercase text-[#1d4a36] mb-3 group-hover:underline">
              Tamper-Evident Audit Chain
            </h3>
            <p className="text-[#4a554e] leading-relaxed mb-6">
              Append-only SHA-256 ledger with live integrity verification, safe in-memory tamper
              simulation, and downloadable CSV / JSON audit exports.
            </p>
            <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#255d44]">
              Open Audit Chain →
            </span>
          </Link>
        </div>
      </section>

      {/* High-Contrast Boundary Table */}
      <section className="max-w-7xl mx-auto px-6 pb-20">
        <div className="border-t-2 border-[#1d4a36] pt-16">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[#4a554e] mb-2">
            Intentional Boundaries
          </p>
          <h2 className="font-display text-3xl md:text-4xl font-extrabold uppercase text-[#1d4a36] mb-8">
            Complementing National Portals — Never Duplicating Them.
          </h2>
          <div className="overflow-x-auto border-2 border-[#1d4a36]">
            <table className="table-zuppo">
              <thead>
                <tr>
                  <th>Existing System</th>
                  <th>What It Already Solves</th>
                  <th>Somonnoy Complement</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="font-bold">Amar Dhaka / DSCC / 333</td>
                  <td className="text-[#4a554e]">Citizen civic complaint ticketing</td>
                  <td>Direct outbound links from Public Map — zero duplicated intake.</td>
                </tr>
                <tr>
                  <td className="font-bold">NGOAB Online Solution</td>
                  <td className="text-[#4a554e]">NGO registration &amp; project approvals</td>
                  <td>Adds real-time ward quota locks &amp; utility outage alerts.</td>
                </tr>
                <tr>
                  <td className="font-bold">NSDI-BD</td>
                  <td className="text-[#4a554e]">Static geospatial metadata catalogs</td>
                  <td>Adds live moratorium cooldowns &amp; cross-agency collision blocking.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}
