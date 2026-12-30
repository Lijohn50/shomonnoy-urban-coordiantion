export type TenantType = "CITY_CORP" | "UTILITY" | "NGO";
export type Role = "CENTRAL_COORDINATOR" | "TENANT_ADMIN" | "FIELD_OP" | "AUDITOR";
export type InterventionModule = "ROAD_DIG" | "UTILITY_SHUTDOWN" | "NGO_CAMPAIGN";
export type Priority = "ROUTINE" | "EMERGENCY";
export type InterventionStatus = "DRAFT" | "APPROVED" | "MERGED" | "ACTIVE" | "COMPLETED";
export type AlertStatus = "PENDING" | "ACCEPTED" | "RESOLVED";

export interface AuthUser {
  token: string;
  userId: string;
  fullName: string;
  email: string;
  tenantId: string;
  tenantName: string;
  tenantType: TenantType;
  role: Role;
}

export interface Zone {
  zoneId: string;
  wardCode: string;
  segmentLabel: string;
  coordinatesJson: string;
  pavedAt: string | null;
  moratoriumDays: number;
  moratoriumUntil?: string | null;
  riskScore: number;
}

export interface Intervention {
  id: string;
  tenantId: string;
  module: InterventionModule;
  zoneId: string;
  title: string;
  description?: string;
  startDate: string;
  endDate: string;
  priority: Priority;
  targetQty?: number;
  claimedQty?: number;
  jointGroupId?: string;
  repairBondAttached?: boolean;
  status: InterventionStatus;
}

export interface CrossTenantAlert {
  id: string;
  sourceInterventionId: string;
  targetTenantId: string;
  zoneId: string;
  alertType: string;
  message: string;
  status: AlertStatus;
  acceptedByUserId?: string;
  createdAtUtc: string;
}

export interface AuditEvent {
  eventId: string;
  seqNum: number;
  tenantId: string;
  actorUserId: string;
  entityId: string;
  action: string;
  payloadSummary: string;
  prevHash: string;
  eventHash: string;
  createdAtUtc: string;
}
