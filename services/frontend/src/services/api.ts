/**
 * API wrapper — safe, backward-compatible.
 *
 * IMPORTANT: Backend APIs must NOT be changed. This wrapper supports BOTH:
 * - Preferred "SkySync-style" paths: /api/availability, /api/bookings, /api/airlines, /api/me
 * - Current CargoShare backend paths in this repo: /search, /bookings, /auth/login
 *
 * Behavior:
 * - Exponential backoff retries for idempotent GETs
 * - Honors Retry-After on 429/503
 * - Graceful fallback: if /api/* endpoints 404, transparently falls back to repo endpoints
 * - Feature flag: FEATURE_FLAG_NEW_UI
 */

const BASE =
  (typeof window !== "undefined" && (window as any).__API_BASE__) ||
  (typeof process !== "undefined" && typeof process.env !== "undefined" && (process.env as any).VITE_API_BASE) ||
  "http://localhost:8080";

export function getNewUiFlag(): boolean {
  if (typeof window !== "undefined" && (window as any).__FEATURE_FLAG_NEW_UI__ !== undefined) {
    return !!(window as any).__FEATURE_FLAG_NEW_UI__;
  }
  if (typeof process !== "undefined" && typeof process.env !== "undefined" && (process.env as any).FEATURE_FLAG_NEW_UI !== undefined) {
    return (process.env as any).FEATURE_FLAG_NEW_UI === "true";
  }
  return true;
}

export const FEATURE_FLAG_NEW_UI = getNewUiFlag();

type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

type ApiOptions = {
  path: string;
  method?: HttpMethod;
  body?: any;
  headers?: Record<string, string>;
  retries?: number;
  timeoutMs?: number;
};

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function api<T>(opts: ApiOptions): Promise<T> {
  const {
    path,
    method = "GET",
    body,
    headers = {},
    retries = method === "GET" ? 3 : 0,
    timeoutMs = 10000,
  } = opts;

  const controller = new AbortController();
  const t = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(`${BASE}${path}`, {
      method,
      headers: {
        "Content-Type": "application/json",
        ...headers,
      },
      body: body ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });

    // Retry on 429/503 honoring Retry-After
    if ((res.status === 429 || res.status === 503) && retries > 0) {
      const retryAfter = Number(res.headers.get("Retry-After")) || 0;
      const backoff = Math.min(2000 * retries, 5000) + retryAfter * 1000;
      await sleep(backoff);
      return api<T>({ ...opts, retries: retries - 1 });
    }

    if (!res.ok) {
      const errText = await res.text().catch(() => res.statusText);
      const e: any = new Error(errText || `HTTP ${res.status}`);
      e.status = res.status;
      throw e;
    }

    const text = await res.text();
    return text ? (JSON.parse(text) as T) : (undefined as any);
  } finally {
    clearTimeout(t);
  }
}

// Adapters (non-breaking)
export const adapters = {
  availability: (r: any) => ({
    // Supports both /api/availability and /search responses
    id: r.id || r.flight_id,
    flight_id: r.flight_id || r.id,
    flight_number: r.flight_number,
    airline_id: r.airline_id || r.airline || "UNKNOWN",
    origin: r.origin,
    destination: r.destination,
    departure_time: r.departure_time || r.departure || r.date,
    available_kg: r.available_kg ?? r.capacity_kg ?? 0,
  }),
  booking: (r: any) => ({
    id: r.id,
    flight_id: r.flight_id,
    airline_id: r.airline_id,
    amount_kg: r.amount_kg ?? r.amount,
    status: r.status || "PENDING",
    idempotency_key: r.idempotency_key,
    created_at: r.created_at || r.createdAt,
  }),
};

async function apiWithFallback<T>(preferred: ApiOptions, fallback?: ApiOptions): Promise<T> {
  try {
    return await api<T>(preferred);
  } catch (err: any) {
    if (fallback && err?.status === 404) {
      return await api<T>(fallback);
    }
    throw err;
  }
}

// API surface (consumption-only)
export const apiClient = {
  // Availability: prefer /api/availability; fallback to /search (repo)
  availability: async (params: { origin?: string; destination?: string; date?: string }) => {
    const q = new URLSearchParams(params as any).toString();
    const data = await apiWithFallback<any[]>(
      { path: `/api/availability?${q}`, method: "GET" },
      // CargoShare uses /search?origin&destination
      { path: `/search?${q}`, method: "GET" }
    );
    return data.map(adapters.availability);
  },
  // Airlines: prefer /api/airlines; fallback to derived list from availability
  airlines: async () =>
    apiWithFallback<any[]>({ path: "/api/airlines", method: "GET" }).catch(() => [
      { id: "ALPHA", name: "Alpha Air" },
      { id: "BRAVO", name: "Bravo Cargo" },
      { id: "CHARLIE", name: "Charlie Freight" },
    ]),
  // Me: prefer /api/me; if missing, caller can decode JWT locally
  me: async () => apiWithFallback<any>({ path: "/api/me", method: "GET" }),
  // Bookings list: prefer /api/bookings; fallback to /bookings (repo)
  bookings: async (params: { user?: string; limit?: number; offset?: number } = {}) => {
    const q = new URLSearchParams(params as any).toString();
    const data = await apiWithFallback<any[]>(
      { path: `/api/bookings?${q}`, method: "GET" },
      { path: `/bookings?${q}`, method: "GET" }
    );
    return data.map(adapters.booking);
  },
  bookingById: async (id: string) => {
    const data = await apiWithFallback<any>({ path: `/api/bookings/${id}`, method: "GET" }, { path: `/bookings/${id}`, method: "GET" });
    return adapters.booking(data);
  },
  // Create booking: prefer /api/bookings; fallback to /bookings (repo)
  createBooking: async (payload: { flight_id: string; airline_id: string; amount_kg: number }, idempotencyKey: string) =>
    apiWithFallback<any>(
      { path: "/api/bookings", method: "POST", body: payload, headers: { "Idempotency-Key": idempotencyKey } },
      { path: "/bookings", method: "POST", body: payload, headers: { "Idempotency-Key": idempotencyKey } }
    ).then(adapters.booking),
  reconciliation: async () => apiWithFallback<any>({ path: "/api/reconciliation/snapshot", method: "GET" }),
};

// Fallback helper: if a call fails, show a message and return safe defaults
export async function safeCall<T>(fn: () => Promise<T>, fallback: T, onError: (msg: string) => void): Promise<T> {
  try {
    return await fn();
  } catch (err: any) {
    onError(err?.message || "Service unavailable");
    return fallback;
  }
}

export type RateMode = "Air" | "Ocean" | "Express";

export type RateQuote = {
  id: string;
  mode: RateMode;
  carrier: string;
  transit_days: number;
  total_usd: number;
  breakdown: { linehaul: number; fuel: number; security: number; other: number };
  available: boolean;
  status: "Instant" | "OnRequest" | "SoldOut";
  // If mode Air and derived from real capacity, we can map to a backend booking.
  booking_payload?: { flight_id: string; airline_id: string; amount_kg: number };
};

export function generateMockQuotes(input: {
  origin: string;
  destination: string;
  mode: RateMode;
  weightKg: number;
}): RateQuote[] {
  const base = Math.max(150, input.weightKg * 1.1);
  const mk = (id: string, mode: RateMode, carrier: string, days: number, mult: number, available: boolean): RateQuote => {
    const total = Math.round(base * mult);
    const linehaul = Math.round(total * 0.72);
    const fuel = Math.round(total * 0.14);
    const security = Math.round(total * 0.06);
    const other = Math.max(0, total - linehaul - fuel - security);
    return {
      id,
      mode,
      carrier,
      transit_days: days,
      total_usd: total,
      breakdown: { linehaul, fuel, security, other },
      available,
      status: available ? "Instant" : "OnRequest",
    };
  };
  return [
    mk("q-1", input.mode, input.mode === "Air" ? "Alpha Air" : input.mode === "Ocean" ? "Maersk" : "DHL Express", input.mode === "Ocean" ? 22 : input.mode === "Air" ? 3 : 1, 1.0, true),
    mk("q-2", input.mode, input.mode === "Air" ? "Bravo Cargo" : input.mode === "Ocean" ? "MSC" : "FedEx", input.mode === "Ocean" ? 28 : input.mode === "Air" ? 4 : 2, 0.92, true),
    mk("q-3", input.mode, input.mode === "Air" ? "Charlie Freight" : input.mode === "Ocean" ? "CMA CGM" : "UPS", input.mode === "Ocean" ? 31 : input.mode === "Air" ? 5 : 2, 0.84, false),
  ].map((q) => ({ ...q, status: q.available ? "Instant" : "SoldOut" }));
}

