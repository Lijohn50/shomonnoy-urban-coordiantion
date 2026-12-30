"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { AuthUser } from "./types";
import { API_BASE, DEMO_ACCOUNTS } from "./mockData";

interface AuthContextValue {
  user: AuthUser | null;
  login: (email: string, password: string) => Promise<{ ok: boolean; error?: string; mode?: "live" | "demo" }>;
  logout: () => void;
  apiMode: "live" | "demo";
}

const AuthContext = createContext<AuthContextValue | null>(null);
const STORAGE_KEY = "somonnoy_auth_user";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [apiMode, setApiMode] = useState<"live" | "demo">("demo");

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as AuthUser;
        setUser(parsed);
        setApiMode(parsed.token.startsWith("demo-") ? "demo" : "live");
      }
    } catch {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, []);

  const login = async (email: string, password: string) => {
    // Try live Spring Boot backend first
    try {
      const res = await fetch(`${API_BASE}/api/v1/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      if (res.ok) {
        const data = (await res.json()) as AuthUser;
        setUser(data);
        setApiMode("live");
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
        return { ok: true, mode: "live" as const };
      }
      if (res.status === 401) {
        return { ok: false, error: "Invalid email or password." };
      }
    } catch {
      // Backend offline — allow synthetic demo login so UI stays inspectable
    }

    const demo = DEMO_ACCOUNTS.find(
      (a) => a.email.toLowerCase() === email.trim().toLowerCase() && a.password === password
    );
    if (!demo) {
      return { ok: false, error: "Invalid demo credentials (or backend API offline)." };
    }
    const demoUser: AuthUser = {
      token: `demo-${demo.userId}`,
      userId: demo.userId,
      fullName: demo.fullName,
      email: demo.email,
      tenantId: demo.tenantId,
      tenantName: demo.tenantName,
      tenantType: demo.tenantType,
      role: demo.role,
    };
    setUser(demoUser);
    setApiMode("demo");
    localStorage.setItem(STORAGE_KEY, JSON.stringify(demoUser));
    return { ok: true, mode: "demo" as const };
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem(STORAGE_KEY);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, apiMode }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
