import { log } from "../../shared/logger";

export type UserRole = "admin" | "carrier" | "broker" | "approver" | "forwarder" | "carrier_ops";

export type PermissionRule = {
  actions: string[];
  maxWeight?: number;
  maxPricePerKg?: number;
  requiresApprovalAbove?: { weight?: number; pricePerKg?: number };
};

const roleAliases: Record<string, UserRole> = {
  admin: "admin",
  platform_admin: "admin",
  carrier: "carrier",
  carrier_ops: "carrier_ops",
  airline_admin: "carrier",
  forwarder: "broker",
  broker: "broker",
  approver: "approver",
};

let permissionMatrix: Record<UserRole, PermissionRule> = {
  admin: { actions: ["book", "hold", "approve"] },
  approver: { actions: ["approve", "hold"], maxWeight: 5000, maxPricePerKg: 5 },
  carrier: { actions: ["book", "hold"], maxWeight: 5000, requiresApprovalAbove: { pricePerKg: 4 } },
  carrier_ops: { actions: ["book", "hold"], maxWeight: 4000, requiresApprovalAbove: { pricePerKg: 3 } },
  broker: { actions: ["book", "hold"], maxWeight: 2000, requiresApprovalAbove: { weight: 1200, pricePerKg: 2 } },
  forwarder: { actions: ["book", "hold"], maxWeight: 1500, requiresApprovalAbove: { weight: 800, pricePerKg: 1.8 } },
};

// Optional runtime overrides via env JSON
const rulesJson = process.env.RBAC_RULES_JSON;
if (rulesJson) {
  try {
    const parsed = JSON.parse(rulesJson);
    permissionMatrix = { ...permissionMatrix, ...parsed };
    log("info", "rbac: loaded rules from env");
  } catch (err) {
    log("warn", "rbac: failed to parse RBAC_RULES_JSON", { err: (err as Error).message });
  }
}

export type PermissionContext = {
  action: "book" | "hold" | "approve";
  weight?: number;
  pricePerKg?: number;
  route?: string;
};

export function normalizeRole(role?: string): UserRole {
  if (!role) return "broker";
  const key = role.toLowerCase();
  return roleAliases[key] || "broker";
}

export function checkPermission(user: { role?: string }, action: PermissionContext["action"], ctx: PermissionContext) {
  const normalized = normalizeRole(user.role);
  const rule = permissionMatrix[normalized];
  if (!rule) {
    log("warn", "rbac: no rule, default deny", { role: normalized });
    return { allowed: false, requiresApproval: true, reason: "role not recognized" };
  }

  if (!rule.actions.includes(action)) {
    return { allowed: false, requiresApproval: true, reason: "action not permitted" };
  }

  const weight = ctx.weight ?? 0;
  const pricePerKg = ctx.pricePerKg ?? 0;

  if (rule.maxWeight && weight > rule.maxWeight) {
    return { allowed: false, requiresApproval: true, reason: `exceeds weight limit ${rule.maxWeight}kg` };
  }
  if (rule.maxPricePerKg && pricePerKg > rule.maxPricePerKg) {
    return { allowed: false, requiresApproval: true, reason: `exceeds price limit $${rule.maxPricePerKg}/kg` };
  }

  if (rule.requiresApprovalAbove?.weight && weight > rule.requiresApprovalAbove.weight) {
    return { allowed: false, requiresApproval: true, reason: "needs approval for high weight" };
  }
  if (rule.requiresApprovalAbove?.pricePerKg && pricePerKg > rule.requiresApprovalAbove.pricePerKg) {
    return { allowed: false, requiresApproval: true, reason: "needs approval for high rate" };
  }

  return { allowed: true, requiresApproval: false, reason: "permitted" };
}

export const approvalThresholds: Record<UserRole, { pricePerKg: number; weight: number }> = {
  admin: { pricePerKg: Infinity, weight: Infinity },
  approver: { pricePerKg: 5, weight: 5000 },
  carrier: { pricePerKg: 4, weight: 5000 },
  carrier_ops: { pricePerKg: 3, weight: 4000 },
  broker: { pricePerKg: 2, weight: 2000 },
  forwarder: { pricePerKg: 1.8, weight: 1500 },
};

