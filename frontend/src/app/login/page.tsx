"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";
import { DEMO_ACCOUNTS } from "@/lib/mockData";
import StatusTag from "@/components/StatusTag";

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [email, setEmail] = useState("coord@dncc.demo");
  const [password, setPassword] = useState("DemoPass#2026");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    const result = await login(email, password);
    setLoading(false);
    if (!result.ok) {
      setError(result.error || "Sign-in failed.");
      return;
    }
    router.push("/road-works");
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-16">
      <div className="mb-12 pb-6 border-b-2 border-[#1d4a36]">
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[#4a554e] mb-2">
          Multi-Tenant Authentication
        </p>
        <h1 className="font-display text-4xl md:text-5xl font-extrabold uppercase text-[#1d4a36]">
          Sign in to Somonnoy
        </h1>
        <p className="text-[#4a554e] mt-3 max-w-2xl">
          Every JWT binds your session to a specific organization and RBAC role. Pick any
          pre-seeded synthetic demo account below to test conflict locks and cross-tenant isolation.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        <form onSubmit={handleSubmit} className="lg:col-span-5 panel-flat p-8 space-y-5 h-fit border-2 border-[#1d4a36]">
          <div>
            <label className="block font-display text-sm font-bold uppercase tracking-wider text-[#1d4a36] mb-2">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input-flat"
              placeholder="you@org.demo"
            />
          </div>

          <div>
            <label className="block font-display text-sm font-bold uppercase tracking-wider text-[#1d4a36] mb-2">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input-flat"
              placeholder="••••••••"
            />
          </div>

          {error && (
            <div className="p-3.5 border-l-4 border-[#972828] bg-[#f9ecec] text-[#972828] text-sm font-semibold">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full py-3.5 text-sm font-bold uppercase tracking-wider"
          >
            {loading ? "Signing in..." : "Sign in"}
          </button>

          <p className="text-xs text-[#4a554e] pt-3 border-t border-[#ddd6be]">
            Hits live Spring Boot API when available at{" "}
            <code className="font-mono text-[#1d4a36]">NEXT_PUBLIC_API_URL</code>. Automatically
            uses clearly labeled <strong>PREVIEW</strong> mode otherwise.
          </p>
        </form>

        <div className="lg:col-span-7">
          <div className="flex items-center justify-between bg-[#1d4a36] text-[#faf4df] px-5 py-3">
            <h2 className="font-display text-sm font-bold uppercase tracking-wider">
              Pre-Seeded Demo Accounts
            </h2>
            <span className="font-mono text-xs text-[#b3f426]">Password: DemoPass#2026</span>
          </div>

          <div className="divide-y divide-[#c9c1a7] border-x-2 border-b-2 border-[#1d4a36] bg-white">
            {DEMO_ACCOUNTS.map((acct) => (
              <div
                key={acct.email}
                className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#f5eed6] transition-colors"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-3 mb-1">
                    <span className="font-bold text-[#1d4a36]">{acct.tenantName}</span>
                    <StatusTag
                      label={acct.role.replace("_", " ")}
                      tone={acct.role === "AUDITOR" ? "lime" : "forest"}
                    />
                  </div>
                  <div className="font-mono text-xs text-[#255d44] font-semibold mb-1">{acct.email}</div>
                  <p className="text-xs text-[#4a554e]">{acct.summary}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setEmail(acct.email);
                    setPassword(acct.password);
                  }}
                  className="btn-secondary shrink-0 px-3.5 py-2 text-xs font-bold uppercase tracking-wider"
                >
                  Fill Login
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
