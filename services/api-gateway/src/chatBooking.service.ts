import fetch from "cross-fetch";
import { log } from "../../shared/logger";
import { checkPermission, normalizeRole } from "./rbac.middleware";
import { createSoftHold, isApproverAvailable, needsApproval, updateApproval } from "./approval.service";
import { evaluateFallback, Quote } from "./fallbackEngine";

const aggUrl = process.env.AGGREGATOR_URL || "http://localhost:3002";
const bookingUrl = process.env.BOOKING_URL || "http://localhost:3003";

export type ChatIntent = {
  origin: string;
  destination: string;
  weight: number;
  priceCap?: number;
  deadline?: string;
};

export type BookingAuditLog = {
  id: string;
  user: string;
  role: string;
  action: string;
  message: string;
  timestamp: number;
  meta?: Record<string, any>;
};

const auditLog: BookingAuditLog[] = [];
function audit(entry: Omit<BookingAuditLog, "timestamp">) {
  const record = { ...entry, timestamp: Date.now() };
  auditLog.push(record);
  log("info", "booking-audit", record);
  return record;
}

export function getAuditLog() {
  return auditLog.slice(-200);
}

export function parseIntent(text: string): ChatIntent {
  const upper = text.toUpperCase();
  const codes = upper.match(/\b[A-Z]{3}\b/g) || [];
  const numbers = text.match(/\d+(\.\d+)?/g) || [];
  const weight = Math.min(Number(numbers[0] || "500"), 10000);
  const priceCapMatch = text.match(/\$?(\d+(\.\d+)?)(?=\s*\/?KG)/i);
  const priceCap = priceCapMatch ? Number(priceCapMatch[1]) : undefined;
  const deadlineMatch = text.match(/\b\d{4}-\d{2}-\d{2}\b/);
  const deadline = deadlineMatch ? deadlineMatch[0] : undefined;

  return {
    origin: codes[0] || "",
    destination: codes[1] || "",
    weight,
    priceCap,
    deadline,
  };
}

function validateIntent(intent: ChatIntent) {
  const errors: string[] = [];
  if (!intent.origin || intent.origin.length !== 3) errors.push("Origin must be a 3-letter IATA code.");
  if (!intent.destination || intent.destination.length !== 3) errors.push("Destination must be a 3-letter IATA code.");
  if (intent.origin && intent.destination && intent.origin === intent.destination) errors.push("Origin and destination must differ.");
  if (intent.weight <= 0) errors.push("Weight must be greater than zero.");
  if (intent.priceCap && intent.priceCap <= 0) errors.push("Price cap must be positive.");
  return errors;
}

async function fetchQuotes(intent: ChatIntent, tenantId: string): Promise<Quote[]> {
  const q = new URLSearchParams({
    origin: intent.origin,
    destination: intent.destination,
    date: intent.deadline || "",
  });
  const res = await fetch(`${aggUrl}/search?${q.toString()}`, {
    headers: { "X-Tenant-Id": tenantId },
  });
  if (!res.ok) throw new Error(`search failed ${res.status}`);
  const data = (await res.json()) as any[];
  return data.map((r, idx) => ({
    id: r.id || r.flight_id || `quote-${idx}`,
    airline_id: r.airline_id || r.airline || "ALPHA",
    airline_name: r.airline_name || r.airline_id || "Air Cargo",
    flight_number: r.flight_number || "N/A",
    origin: r.origin,
    destination: r.destination,
    available_kg: r.available_kg ?? r.capacity_kg ?? 0,
    price_usd: r.price_usd ?? r.estimated_price ?? Math.round(150 + (r.available_kg ?? 0) * 0.6),
    transit_time: r.transit_time ?? 24,
  }));
}

function rankQuotes(quotes: Quote[], weight: number, priceCap?: number) {
  return quotes
    .map((q) => {
      const pricePerKg = q.price_usd / Math.max(weight, 1);
      const score =
        pricePerKg * 0.6 + (q.transit_time || 24) * 0.3 + (q.available_kg < weight ? 10 : 0);
      return { ...q, pricePerKg, score };
    })
    .filter((q) => !priceCap || q.pricePerKg <= priceCap)
    .sort((a, b) => a.score - b.score);
}

async function createBooking(user: { email: string; token?: string }, quote: Quote, weight: number, tenantId: string) {
  const res = await fetch(`${bookingUrl}/bookings`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Idempotency-Key": `chat-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      "X-Tenant-Id": tenantId,
    },
    body: JSON.stringify({
      flight_id: quote.id,
      airline_id: quote.airline_id,
      amount_kg: weight,
    }),
  });
  const data = await res.json();
  return { ok: res.ok, data };
}

export async function handleChatBooking(payload: {
  text: string;
  user: { email: string; role?: string };
  autoBook?: boolean;
  tenantId: string;
}) {
  const intent = parseIntent(payload.text);
  const errors = validateIntent(intent);
  if (errors.length) {
    return {
      intent,
      messages: errors,
      quotes: [],
      error: "invalid_intent",
    };
  }
  if (!intent.origin || !intent.destination) {
    return {
      intent,
      messages: ["Please include origin and destination airport codes (e.g., BLR to FRA)."],
      quotes: [],
    };
  }

  const quotes = await fetchQuotes(intent, payload.tenantId);
  if (!quotes.length) {
    return { intent, messages: ["No capacity found. Want me to try alternate dates or routes?"], quotes: [] };
  }

  const ranked = rankQuotes(quotes, intent.weight, intent.priceCap);
  const best = ranked[0];
  const pricePerKg = best.price_usd / Math.max(intent.weight, 1);
  const role = normalizeRole(payload.user.role);

  const permission = checkPermission(payload.user, "book", { action: "book", weight: intent.weight, pricePerKg, route: `${best.origin}-${best.destination}` });
  audit({
    id: `audit-${Date.now()}`,
    user: payload.user.email,
    role,
    action: "chat-intent",
    message: `Parsed intent ${intent.origin}-${intent.destination} ${intent.weight}kg`,
    meta: { intent, permission, tenant: payload.tenantId },
  });

  // If allowed, optionally auto-book
  if (permission.allowed && !permission.requiresApproval) {
    if (payload.autoBook) {
      const booked = await createBooking(payload.user, best, intent.weight, payload.tenantId);
      audit({
        id: `audit-${Date.now()}-book`,
        user: payload.user.email,
        role,
        action: "booking",
        message: booked.ok ? "Booking confirmed" : "Booking failed",
        meta: { quoteId: best.id, response: booked.data },
      });
      if (booked.ok) {
        return {
          intent,
          messages: [
            `Booked ${intent.weight}kg on ${best.airline_name} ${best.flight_number} from ${best.origin} to ${best.destination}.`,
            "Anything else to ship?",
          ],
          quotes: ranked,
          booking: booked.data,
        };
      }
      // fall back to showing quotes if booking failed
      return {
        intent,
        messages: ["I found options, but booking failed. Choose another or retry."],
        quotes: ranked,
        error: "booking_failed",
      };
    }

    return {
      intent,
      messages: [
        `Here are the best options for ${intent.origin} → ${intent.destination}. I can book ${intent.weight}kg now.`,
        `Permission: allowed for role ${role}.`,
      ],
      quotes: ranked,
      approval: { required: false },
    };
  }

  // Needs approval
  const needs = needsApproval(role, intent.weight, pricePerKg);
  if (needs) {
    const hold = createSoftHold({
      userEmail: payload.user.email,
      userRole: role,
      quoteId: best.id,
      pricePerKg,
      weight: intent.weight,
      route: `${best.origin}-${best.destination}`,
    });

    const approverAvailable = isApproverAvailable(role);
    if (!approverAvailable) {
      const fallback = evaluateFallback(role, ranked, intent.weight);
      if (fallback) {
        updateApproval(hold.id, "fallback", "approver unavailable, using fallback");
        return {
          intent,
          messages: [
            "Your approver is unavailable right now. I found pre-approved options to avoid delay.",
            fallback.reason,
            `Permission: ${permission.reason}`,
          ],
          quotes: ranked,
          approval: { required: true, status: "fallback", holdId: hold.id, expiresAt: hold.expiresAt },
          fallback,
        };
      }
      return {
        intent,
        messages: [
          "Approver is unavailable. I placed a soft hold. Choose: wait, re-route, adjust date, or reduce weight.",
          `Permission: ${permission.reason}`,
        ],
        quotes: ranked,
        approval: { required: true, status: "pending", holdId: hold.id, expiresAt: hold.expiresAt },
        fallback: {
          alternatives: [],
          reason: "No pre-approved alternatives met your limits.",
          actions: ["Hold & wait", "Re-route", "Change delivery date", "Reduce capacity"],
        },
      };
    }

    // approver available
    updateApproval(hold.id, "pending", "awaiting approver");
    return {
      intent,
      messages: [
        "I placed a soft hold and requested approval. If it times out, I'll suggest pre-approved options.",
        `Permission: ${permission.reason}`,
      ],
      quotes: ranked,
      approval: { required: true, status: "pending", holdId: hold.id, expiresAt: hold.expiresAt },
    };
  }

  return {
    intent,
    messages: ["This request needs approval. I placed a soft hold and will retry shortly."],
    quotes: ranked,
    approval: { required: true, status: "pending" },
  };
}

