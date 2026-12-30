import type { Metadata } from "next";
import { Fira_Sans_Condensed, Inter, IBM_Plex_Mono, Noto_Sans_Bengali } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/lib/auth";
import Navbar from "@/components/Navbar";

const display = Fira_Sans_Condensed({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-display",
});

const body = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-body",
});

const mono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
});

const bengali = Noto_Sans_Bengali({
  subsets: ["bengali"],
  weight: ["500", "700"],
  variable: "--font-bengali",
});

export const metadata: Metadata = {
  title: "Somonnoy (সমন্বয়) — Urban Coordination & Conflict Kernel",
  description:
    "Multi-tenant spatial-temporal lock preventing blind road cutting, field aid duplication, and unannounced utility shutdown impacts.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${body.variable} ${mono.variable} ${bengali.variable}`}
    >
      <body className="min-h-screen flex flex-col bg-[#faf4df] text-[#1d4a36] font-sans">
        <AuthProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <footer className="bg-[#1d4a36] text-[#faf4df] border-t-2 border-[#255d44] mt-24">
            <div className="max-w-7xl mx-auto px-6 py-12 flex flex-col md:flex-row justify-between gap-8 text-sm">
              <div>
                <div className="font-display font-bold text-2xl tracking-tight text-[#faf4df] mb-2">
                  SOMONNOY <span className="text-[#b3f426] font-sans text-base font-bold ml-1">সমন্বয়</span>
                </div>
                <p className="text-[#c9d4cc] max-w-md leading-relaxed">
                  SEU CS Spark 2026 · Domain C — SDG 17 (Targets 17.16 / 17.17). All displayed
                  wards, agencies, permits, and logs are synthetic demo records.
                </p>
              </div>
              <div className="flex flex-wrap items-start gap-7 text-xs font-bold uppercase tracking-wider text-[#faf4df]">
                <a href="https://dncc.gov.bd/" target="_blank" rel="noreferrer" className="hover:text-[#b3f426]">
                  Amar Dhaka
                </a>
                <a href="https://grs.gov.bd/" target="_blank" rel="noreferrer" className="hover:text-[#b3f426]">
                  GRS Portal
                </a>
                <a href="https://a2i.gov.bd/" target="_blank" rel="noreferrer" className="hover:text-[#b3f426]">
                  Helpline 333
                </a>
                <a href="/docs" className="text-[#b3f426] underline underline-offset-4">
                  /docs &amp; Disclosures
                </a>
              </div>
            </div>
          </footer>
        </AuthProvider>
      </body>
    </html>
  );
}
