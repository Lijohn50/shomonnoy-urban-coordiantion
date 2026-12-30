import { AuditEvent, CrossTenantAlert, Intervention, Role, TenantType, Zone } from "./types";

const addDays = (days: number) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
};

export interface DemoAccount {
  email: string;
  password: string;
  fullName: string;
  tenantId: string;
  tenantName: string;
  tenantType: TenantType;
  role: Role;
  userId: string;
  summary: string;
}

export const DEMO_ACCOUNTS: DemoAccount[] = [
  {
    userId: "U-COORD",
    email: "coord@dncc.demo",
    password: "DemoPass#2026",
    fullName: "Rafiqul Hasan (Mock)",
    tenantId: "T-DNCC",
    tenantName: "DNCC Mock (City Corp)",
    tenantType: "CITY_CORP",
    role: "CENTRAL_COORDINATOR",
    summary: "Set 180-day moratoriums, approve Joint-Trench merges, full oversight.",
  },
  {
    userId: "U-WASA",
    email: "admin@wasa.demo",
    password: "DemoPass#2026",
    fullName: "Nadia Islam (Mock)",
    tenantId: "T-WASA",
    tenantName: "WASA Mock (Water Utility)",
    tenantType: "UTILITY",
    role: "TENANT_ADMIN",
    summary: "Request road digs, emergency overrides, publish water shutdown alerts.",
  },
  {
    userId: "U-DESCO",
    email: "admin@desco.demo",
    password: "DemoPass#2026",
    fullName: "Tariq Mahmud (Mock)",
    tenantId: "T-DESCO",
    tenantName: "DESCO Mock (Power Utility)",
    tenantType: "UTILITY",
    role: "TENANT_ADMIN",
    summary: "Second utility tenant to test 409 overlaps & 403 tenant isolation.",
  },
  {
    userId: "U-NGO-A",
    email: "admin@ngo-alpha.demo",
    password: "DemoPass#2026",
    fullName: "Farhana Akter (Mock)",
    tenantId: "T-NGO-A",
    tenantName: "NGO Alpha Mock",
    tenantType: "NGO",
    role: "TENANT_ADMIN",
    summary: "Claim ward aid quotas, test gap-ward steering, accept outage alerts.",
  },
  {
    userId: "U-NGO-F",
    email: "field@ngo-alpha.demo",
    password: "DemoPass#2026",
    fullName: "Sajid Ahmed (Mock)",
    tenantId: "T-NGO-A",
    tenantName: "NGO Alpha Mock",
    tenantType: "NGO",
    role: "FIELD_OP",
    summary: "Field operations role — no emergency moratorium override privilege.",
  },
  {
    userId: "U-AUD",
    email: "auditor@somonnoy.demo",
    password: "DemoPass#2026",
    fullName: "Dr. Kamal Uddin (Mock)",
    tenantId: "T-AUD",
    tenantName: "Independent Audit Mock",
    tenantType: "CITY_CORP",
    role: "AUDITOR",
    summary: "Strictly read-only access to verify the immutable SHA-256 chain.",
  },
];

export const SEED_ZONES: Zone[] = [
  {
    zoneId: "W15-S01",
    wardCode: "WARD-15",
    segmentLabel: "Satmasjid Road Seg-A (Protected)",
    coordinatesJson: "[[23.7465,90.3760],[23.7495,90.3742]]",
    pavedAt: addDays(-30),
    moratoriumDays: 180,
    moratoriumUntil: addDays(150),
    riskScore: 72,
  },
  {
    zoneId: "W15-S02",
    wardCode: "WARD-15",
    segmentLabel: "Road 27 Connector Seg-B",
    coordinatesJson: "[[23.7510,90.3768],[23.7538,90.3812]]",
    pavedAt: addDays(-240),
    moratoriumDays: 180,
    moratoriumUntil: addDays(-60),
    riskScore: 48,
  },
  {
    zoneId: "W16-S01",
    wardCode: "WARD-16",
    segmentLabel: "Green Road East Seg-C",
    coordinatesJson: "[[23.7440,90.3860],[23.7482,90.3878]]",
    pavedAt: addDays(-300),
    moratoriumDays: 180,
    moratoriumUntil: addDays(-120),
    riskScore: 84,
  },
  {
    zoneId: "W16-S02",
    wardCode: "WARD-16",
    segmentLabel: "Panthapath Link Seg-D",
    coordinatesJson: "[[23.7518,90.3845],[23.7522,90.3910]]",
    pavedAt: addDays(-15),
    moratoriumDays: 180,
    moratoriumUntil: addDays(165),
    riskScore: 61,
  },
];

export const SEED_INTERVENTIONS: Intervention[] = [
  {
    id: "DIG-SEED-01",
    tenantId: "T-WASA",
    module: "ROAD_DIG",
    zoneId: "W15-S02",
    title: "Water Main Replacement (WASA)",
    description: "Scheduled ductile iron line replacement along Road 27.",
    startDate: addDays(2),
    endDate: addDays(8),
    priority: "ROUTINE",
    status: "APPROVED",
  },
  {
    id: "OUT-SEED-01",
    tenantId: "T-WASA",
    module: "UTILITY_SHUTDOWN",
    zoneId: "W16-S01",
    title: "16-Hour Valve Pressure Shutdown",
    description: "Planned main maintenance affecting Ward 16 east clinics.",
    startDate: addDays(1),
    endDate: addDays(2),
    priority: "EMERGENCY",
    status: "ACTIVE",
  },
  {
    id: "AID-W15-01",
    tenantId: "T-NGO-A",
    module: "NGO_CAMPAIGN",
    zoneId: "W15-S01",
    title: "Ward 15 Safe Water & Hygiene Kits",
    startDate: addDays(-2),
    endDate: addDays(14),
    priority: "ROUTINE",
    targetQty: 500,
    claimedQty: 400,
    status: "ACTIVE",
  },
  {
    id: "AID-W16-01",
    tenantId: "T-NGO-A",
    module: "NGO_CAMPAIGN",
    zoneId: "W16-S01",
    title: "Ward 16 Safe Water & Hygiene Kits",
    startDate: addDays(-1),
    endDate: addDays(14),
    priority: "ROUTINE",
    targetQty: 500,
    claimedQty: 60,
    status: "ACTIVE",
  },
];

export const SEED_ALERTS: CrossTenantAlert[] = [
  {
    id: "ALT-SEED-01",
    sourceInterventionId: "OUT-SEED-01",
    targetTenantId: "T-NGO-A",
    zoneId: "W16-S01",
    alertType: "EMERGENCY_OUTAGE",
    message: "16-Hour Valve Pressure Shutdown affects W16-S01. Deploy drinking water support for local clinics.",
    status: "PENDING",
    createdAtUtc: new Date().toISOString(),
  },
];

export const SEED_AUDIT: AuditEvent[] = [
  {
    eventId: "EVT-0001-a1b2c3",
    seqNum: 1,
    tenantId: "T-WASA",
    actorUserId: "U-WASA",
    entityId: "DIG-SEED-01",
    action: "DIG_SEEDED",
    payloadSummary: "Initial Ward 15 water main dig (W15-S02)",
    prevHash: "GENESIS",
    eventHash: "9f8c2e14a7b309c1e5504d1b64ab31280f8e1a9d0b144c3d8b0a1f773e913a1b",
    createdAtUtc: new Date(Date.now() - 1000 * 60 * 60 * 4).toISOString(),
  },
  {
    eventId: "EVT-0002-d4e5f6",
    seqNum: 2,
    tenantId: "T-NGO-A",
    actorUserId: "U-NGO-A",
    entityId: "AID-W15-01",
    action: "AID_SEEDED",
    payloadSummary: "Ward 15 400/500 kits claimed (80% covered)",
    prevHash: "9f8c2e14a7b309c1e5504d1b64ab31280f8e1a9d0b144c3d8b0a1f773e913a1b",
    eventHash: "3b71a0e98c542d1a00fb23c9774d19c8e1204a99bf510293d811e74f6c025d8e",
    createdAtUtc: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
  },
  {
    eventId: "EVT-0003-g7h8i9",
    seqNum: 3,
    tenantId: "T-NGO-A",
    actorUserId: "U-NGO-A",
    entityId: "AID-W16-01",
    action: "AID_SEEDED",
    payloadSummary: "Ward 16 60/500 kits claimed (12% covered — gap ward)",
    prevHash: "3b71a0e98c542d1a00fb23c9774d19c8e1204a99bf510293d811e74f6c025d8e",
    eventHash: "7c441e82d9a3b610f55c8e2a7d10394e6b8a2f1c0d9e7a3b5c1d2e3f4a5b6c7d",
    createdAtUtc: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
  },
];

export const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";
