import { DEMO_ACCOUNTS } from "@/lib/mockData";
import StatusTag from "@/components/StatusTag";

export default function DocsPage() {
  return (
    <div className="max-w-5xl mx-auto px-6 py-16 space-y-16">
      <header className="pb-8 border-b-2 border-[#1d4a36]">
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[#4a554e] mb-3">
          SEU CS Spark 2026 · Official Submission Documentation
        </p>
        <h1 className="font-display text-5xl font-extrabold uppercase text-[#1d4a36] mb-4">
          Somonnoy (সমন্বয়) — /docs
        </h1>
        <p className="text-lg text-[#4a554e] max-w-3xl leading-relaxed">
          Domain C — <strong>SDG 17 (Targets 17.16 &amp; 17.17)</strong>. A multi-tenant
          spatial-temporal conflict &amp; coordination kernel connecting city corporations,
          utilities, NGOs, and citizens without duplicating existing government portals.
        </p>
      </header>

      <section>
        <h2 className="font-display text-3xl font-extrabold uppercase text-[#1d4a36] mb-2">
          1. Pre-Created Demo Credentials
        </h2>
        <p className="text-sm text-[#4a554e] mb-6">
          Shared demo password: <code className="font-mono font-bold text-[#1d4a36] bg-[#f5eed6] px-2 py-0.5 border border-[#1d4a36]">DemoPass#2026</code>.
          No signup, email verification, or manual approval required.
        </p>
        <div className="overflow-x-auto border-2 border-[#1d4a36]">
          <table className="table-zuppo">
            <thead>
              <tr>
                <th>Organization</th>
                <th>Role</th>
                <th>Email</th>
                <th>Access Scope</th>
              </tr>
            </thead>
            <tbody>
              {DEMO_ACCOUNTS.map((a) => (
                <tr key={a.email}>
                  <td className="font-bold">{a.tenantName}</td>
                  <td><StatusTag label={a.role} tone={a.role === "AUDITOR" ? "lime" : "forest"} /></td>
                  <td className="font-mono text-xs font-semibold text-[#255d44]">{a.email}</td>
                  <td className="text-xs text-[#4a554e]">{a.summary}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="font-display text-3xl font-extrabold uppercase text-[#1d4a36]">
          2. Local Build &amp; Verification
        </h2>
        <div className="p-6 bg-[#1d4a36] text-[#faf4df] font-mono text-xs leading-loose overflow-x-auto border-2 border-[#255d44]">
          <div className="text-[#c9d4cc]"># Backend (Java 21 + Spring Boot 3.5.5, H2 dev profile)</div>
          <div className="text-[#b3f426]">cd backend &amp;&amp; mvn spring-boot:run -Dspring-boot.run.profiles=dev</div>
          <div className="mt-3 text-[#c9d4cc]"># Run all 7 automated JUnit 5 tests</div>
          <div className="text-[#b3f426]">cd backend &amp;&amp; mvn test</div>
          <div className="mt-3 text-[#c9d4cc]"># Frontend (Next.js + React + Tailwind + Leaflet)</div>
          <div className="text-[#b3f426]">cd frontend &amp;&amp; npm install &amp;&amp; NEXT_PUBLIC_API_URL=http://localhost:8080 npm run dev</div>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="font-display text-3xl font-extrabold uppercase text-[#1d4a36]">
          3. Third-Party &amp; Generative AI Disclosures
        </h2>
        <ul className="space-y-2.5 text-sm text-[#1d4a36] list-disc pl-6 leading-relaxed">
          <li><strong>Backend libraries:</strong> Spring Boot 3.5.5 (Web, Security, Data JPA, Validation), PostgreSQL JDBC, H2 (dev/test), JJWT 0.12.6, JUnit 5.</li>
          <li><strong>Frontend libraries:</strong> Next.js 15, React 19, TypeScript, Tailwind CSS, Leaflet, OpenStreetMap tiles, Lucide React icons, Google Fonts (Fira Sans Condensed, Inter, IBM Plex Mono, Noto Sans Bengali).</li>
          <li><strong>Generative AI disclosure:</strong> Generative AI assisted in scaffolding boilerplate Spring Boot MVC code, Next.js UI components, Tailwind tokens, and unit test drafts. All domain boundaries, synthetic datasets, reviews, and final commits are owned by the team.</li>
        </ul>
      </section>

      <section className="space-y-4">
        <h2 className="font-display text-3xl font-extrabold uppercase text-[#1d4a36]">
          4. Simulated Data &amp; Known Limitations
        </h2>
        <div className="panel-flat p-7 border-l-4 border-l-[#972828] space-y-3 text-sm text-[#1d4a36]">
          <p><strong>Synthetic Data Only:</strong> Ward 15 / Ward 16 segments, agencies, leak histories, outages, and NGO campaigns are 100% synthetic demo records. Zero real NIDs or personal phone numbers.</p>
          <p><strong>No Live Govt APIs:</strong> WASA, DESCO, DNCC, Titas, and NGOAB do not expose public write APIs; this build uses seeded mock tenants.</p>
          <p><strong>Preview Fallback:</strong> If the Spring Boot API is unreachable, the UI switches to a clearly labeled <em>PREVIEW</em> mode executing the same deterministic rules client-side.</p>
          <p><strong>Future Roadmap:</strong> Integrating <strong>NPT-Sync</strong> to export Somonnoy operational logs into Bangladesh&apos;s &ldquo;39+1&rdquo; National Priority Targets schema.</p>
        </div>
      </section>
    </div>
  );
}
