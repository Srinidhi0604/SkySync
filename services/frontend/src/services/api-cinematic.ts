/**
 * Enhanced API wrapper for dark cinematic UI
 * - JWT authentication with automatic token injection
 * - Exponential backoff retries for GETs
 * - Retry-After header respect
 * - Normalized UI shapes via adapters
 * - Graceful degradation on endpoint failures
 */

const BASE =
  (typeof window !== "undefined" && (window as any).__API_BASE__) ||
  (typeof import.meta !== "undefined" && (import.meta as any).env?.VITE_API_BASE) ||
  "http://localhost:8080";

export const FEATURE_FLAG_NEW_UI =
  (typeof window !== "undefined" && (window as any).__FEATURE_FLAG_NEW_UI__) ??
  (typeof import.meta !== "undefined" && (import.meta as any).env?.FEATURE_FLAG_NEW_UI) ??
  localStorage.getItem("FEATURE_FLAG_NEW_UI") === "true" ??
  true;

type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

type ApiOptions = {
  path: string;
  method?: HttpMethod;
  body?: any;
  headers?: Record<string, string>;
  retries?: number;
  timeoutMs?: number;
  requireAuth?: boolean;
};

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

function getAuthToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const stored = sessionStorage.getItem("cargoshare:user");
    if (stored) {
      const parsed = JSON.parse(stored);
      return parsed?.token || null;
    }
  } catch {}
  return null;
}

async function api<T>(opts: ApiOptions): Promise<T> {
  const {
    path,
    method = "GET",
    body,
    headers = {},
    retries = method === "GET" ? 3 : 0,
    timeoutMs = 10000,
    requireAuth = false,
  } = opts;

  // Inject JWT if available
  const token = getAuthToken();
  if (token && requireAuth) {
    headers["Authorization"] = `Bearer ${token}`;
  }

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
      const backoff = Math.min(2000 * Math.pow(2, 3 - retries), 5000) + retryAfter * 1000;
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

// ===== ADAPTERS: Normalize backend responses to UI shapes =====

export type AvailabilityUI = {
  id: string;
  flight_id: string;
  flight_number: string;
  airline_id: string;
  airline_name: string;
  origin: string;
  destination: string;
  departure_time: string;
  available_kg: number;
  // Computed UI fields
  transit_time: number; // hours
  load_percent: number; // 0-100
  price_usd: number; // estimated
  status: "available" | "limited" | "sold_out";
};

export type BookingUI = {
  id: string;
  flight_id: string;
  airline_id: string;
  airline_name: string;
  amount_kg: number;
  status: "PENDING" | "CONFIRMED" | "CANCELLED" | "IN_TRANSIT" | "DELIVERED";
  idempotency_key: string;
  created_at: string;
  // Computed UI fields
  origin?: string;
  destination?: string;
  departure_time?: string;
  estimated_arrival?: string;
};

export type AirlineUI = {
  id: string;
  name: string;
  logo_url?: string;
};

export type UserUI = {
  email: string;
  role: "forwarder" | "airline_admin" | "platform_admin";
  sub?: string;
  org_id?: string;
};

// Mock airline names lookup (fallback if /api/airlines unavailable)
const AIRLINE_NAMES: Record<string, string> = {
  ALPHA: "Alpha Air",
  BRAVO: "Bravo Cargo",
  CHARLIE: "Charlie Freight",
  DHL: "DHL Express",
  FDX: "FedEx",
  UPS: "UPS",
};

function getAirlineName(id: string, airlines?: AirlineUI[]): string {
  const found = airlines?.find((a) => a.id === id);
  return found?.name || AIRLINE_NAMES[id] || id;
}

// Route distance lookup (mock, in production would come from backend or geolib)
const ROUTE_DISTANCES: Record<string, number> = {
  "BLR-LHR": 7200,
  "LHR-JFK": 5500,
  "JFK-LAX": 4000,
  "LAX-NRT": 8800,
};

function estimateTransitTime(origin: string, destination: string): number {
  const key = `${origin}-${destination}`;
  const dist = ROUTE_DISTANCES[key] || 5000; // default 5000km
  return Math.round(dist / 800); // ~800 km/h average
}

function estimatePrice(availableKg: number, transitHours: number): number {
  // Simple pricing model: base + weight + speed premium
  const base = 150;
  const weightCost = availableKg * 0.8;
  const speedPremium = transitHours < 24 ? 200 : transitHours < 72 ? 100 : 0;
  return Math.round(base + weightCost + speedPremium);
}

export const adapters = {
  availability: (r: any, airlines?: AirlineUI[]): AvailabilityUI => {
    const origin = r.origin || "";
    const dest = r.destination || "";
    const transitTime = estimateTransitTime(origin, dest);
    const availableKg = r.available_kg ?? r.capacity_kg ?? 0;
    const totalCapacity = availableKg * 1.5; // Assume 66% utilization
    const loadPercent = Math.round((1 - availableKg / totalCapacity) * 100);
    const price = estimatePrice(availableKg, transitTime);

    let status: "available" | "limited" | "sold_out" = "available";
    if (availableKg < 100) status = "sold_out";
    else if (availableKg < 500) status = "limited";

    return {
      id: r.id || r.flight_id || `flight-${Date.now()}`,
      flight_id: r.flight_id || r.id || "",
      flight_number: r.flight_number || "N/A",
      airline_id: r.airline_id || r.airline || "UNKNOWN",
      airline_name: getAirlineName(r.airline_id || r.airline || "UNKNOWN", airlines),
      origin,
      destination: dest,
      departure_time: r.departure_time || r.departure || r.date || new Date().toISOString(),
      available_kg: availableKg,
      transit_time: transitTime,
      load_percent: loadPercent,
      price_usd: price,
      status,
    };
  },

  booking: (r: any, airlines?: AirlineUI[]): BookingUI => {
    return {
      id: r.id,
      flight_id: r.flight_id,
      airline_id: r.airline_id,
      airline_name: getAirlineName(r.airline_id, airlines),
      amount_kg: r.amount_kg ?? r.amount ?? 0,
      status: (r.status || "PENDING").toUpperCase() as BookingUI["status"],
      idempotency_key: r.idempotency_key || "",
      created_at: r.created_at || r.createdAt || new Date().toISOString(),
      origin: r.origin,
      destination: r.destination,
      departure_time: r.departure_time,
      estimated_arrival: r.estimated_arrival,
    };
  },

  airline: (r: any): AirlineUI => ({
    id: r.id,
    name: r.name || r.id,
    logo_url: r.logo_url,
  }),

  user: (r: any): UserUI => ({
    email: r.email || r.sub || "",
    role: (r.role || "forwarder") as UserUI["role"],
    sub: r.sub,
    org_id: r.org_id,
  }),
};

// ===== API CLIENT: Typed functions for UI consumption =====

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

export const apiClient = {
  // Get availability with normalized UI shape
  getAvailability: async (params: { origin?: string; destination?: string; date?: string }): Promise<AvailabilityUI[]> => {
    const q = new URLSearchParams(params as any).toString();
    const airlines = await apiClient.getAirlines().catch(() => []);
    const data = await apiWithFallback<any[]>(
      { path: `/api/availability?${q}`, method: "GET" },
      { path: `/search?${q}`, method: "GET" }
    );
    return data.map((r) => adapters.availability(r, airlines));
  },

  // Get airlines list
  getAirlines: async (): Promise<AirlineUI[]> => {
    const data = await apiWithFallback<any[]>({ path: "/api/airlines", method: "GET" }).catch(() => []);
    return data.map(adapters.airline);
  },

  // Get current user
  getMe: async (): Promise<UserUI> => {
    const data = await apiWithFallback<any>({ path: "/api/me", method: "GET", requireAuth: true });
    return adapters.user(data);
  },

  // List bookings with pagination
  listBookings: async (params: { user?: string; limit?: number; offset?: number } = {}): Promise<BookingUI[]> => {
    const q = new URLSearchParams(params as any).toString();
    const airlines = await apiClient.getAirlines().catch(() => []);
    const data = await apiWithFallback<any[]>(
      { path: `/api/bookings?${q}`, method: "GET", requireAuth: true },
      { path: `/bookings?${q}`, method: "GET", requireAuth: true }
    );
    return data.map((r) => adapters.booking(r, airlines));
  },

  // Get single booking by ID
  getBookingById: async (id: string): Promise<BookingUI> => {
    const airlines = await apiClient.getAirlines().catch(() => []);
    const data = await apiWithFallback<any>(
      { path: `/api/bookings/${id}`, method: "GET", requireAuth: true },
      { path: `/bookings/${id}`, method: "GET", requireAuth: true }
    );
    return adapters.booking(data, airlines);
  },

  // Create booking
  createBooking: async (
    payload: { flight_id: string; airline_id: string; amount_kg: number },
    idempotencyKey: string
  ): Promise<BookingUI> => {
    const airlines = await apiClient.getAirlines().catch(() => []);
    const data = await apiWithFallback<any>(
      {
        path: "/api/bookings",
        method: "POST",
        body: payload,
        headers: { "Idempotency-Key": idempotencyKey },
        requireAuth: true,
      },
      {
        path: "/bookings",
        method: "POST",
        body: payload,
        headers: { "Idempotency-Key": idempotencyKey },
        requireAuth: true,
      }
    );
    return adapters.booking(data, airlines);
  },

  // Get reconciliation snapshot
  getReconciliationSnapshot: async (): Promise<any> => {
    return apiWithFallback<any>({ path: "/api/reconciliation/snapshot", method: "GET", requireAuth: true });
  },
};

// Graceful degradation helper
export async function safeCall<T>(fn: () => Promise<T>, fallback: T, onError?: (msg: string) => void): Promise<T> {
  try {
    return await fn();
  } catch (err: any) {
    const msg = err?.message || "Service unavailable";
    if (onError) onError(msg);
    console.warn("API call failed, using fallback:", msg);
    return fallback;
  }
}

// Re-export types and functions from api.ts for compatibility
export type { RateMode, RateQuote } from "./api";
export { generateMockQuotes } from "./api";

