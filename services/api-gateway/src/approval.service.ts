import { log } from "../../shared/logger";
import { normalizeRole, approvalThresholds } from "./rbac.middleware";

export type ApprovalStatus = "pending" | "approved" | "fallback" | "expired";

export type ApprovalRequest = {
  id: string;
  userEmail: string;
  userRole: string;
  quoteId: string;
  pricePerKg: number;
  weight: number;
  route: string;
  status: ApprovalStatus;
  expiresAt: number;
  reason?: string;
};

const holds = new Map<string, ApprovalRequest>();

function generateId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function createSoftHold(req: Omit<ApprovalRequest, "id" | "status" | "expiresAt">) {
  const id = generateId("hold");
  const expiresAt = Date.now() + 10 * 60 * 1000; // 10 minutes
  const hold: ApprovalRequest = { ...req, id, status: "pending", expiresAt };
  holds.set(id, hold);
  log("info", "soft-hold-created", { id, route: req.route, pricePerKg: req.pricePerKg, weight: req.weight });
  return hold;
}

export function updateApproval(id: string, status: ApprovalStatus, reason?: string) {
  const existing = holds.get(id);
  if (!existing) return null;
  const updated = { ...existing, status, reason };
  holds.set(id, updated);
  log("info", "approval-updated", { id, status, reason });
  return updated;
}

export function getApproval(id: string) {
  const record = holds.get(id);
  if (!record) return null;
  if (Date.now() > record.expiresAt && record.status === "pending") {
    record.status = "expired";
    holds.set(id, record);
  }
  return record;
}

export function isApproverAvailable(role: string) {
  // Mock: approver is unavailable during the first 10 seconds of each minute to trigger fallback paths
  const seconds = new Date().getSeconds();
  if (seconds < 10) return false;
  // Also consider if role has approval power
  const normalized = normalizeRole(role);
  return ["admin", "approver"].includes(normalized);
}

export function needsApproval(userRole: string, weight: number, pricePerKg: number) {
  const normalized = normalizeRole(userRole);
  const thresholds = approvalThresholds[normalized] || approvalThresholds.forwarder;
  return weight > thresholds.weight || pricePerKg > thresholds.pricePerKg;
}

export function listHolds() {
  return Array.from(holds.values());
}

