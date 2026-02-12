import fetch from "cross-fetch";

type RequestInit = {
  method?: string;
  headers?: Record<string, string>;
  body?: string;
  signal?: AbortSignal;
};
import { log } from "../../../shared/logger";

type BreakerState = {
  state: "closed" | "open" | "half";
  failures: number;
  nextTry: number;
};

const breaker: Record<string, BreakerState> = {};
const RATE_LIMIT = { capacity: 60, windowMs: 60_000 }; // 60 requests per minute per tenant per upstream
const rateBuckets: Map<string, { count: number; resetAt: number }> = new Map();

function circuitFor(name: string): BreakerState {
  if (!breaker[name]) breaker[name] = { state: "closed", failures: 0, nextTry: 0 };
  return breaker[name];
}

function rateKey(upstream: string, tenantId: string) {
  return `${upstream}:${tenantId}`;
}

function checkRateLimit(upstream: string, tenantId: string) {
  const key = rateKey(upstream, tenantId);
  const now = Date.now();
  const bucket = rateBuckets.get(key) || { count: 0, resetAt: now + RATE_LIMIT.windowMs };
  if (now > bucket.resetAt) {
    bucket.count = 0;
    bucket.resetAt = now + RATE_LIMIT.windowMs;
  }
  bucket.count += 1;
  rateBuckets.set(key, bucket);
  if (bucket.count > RATE_LIMIT.capacity) {
    const err: any = new Error("rate limit exceeded");
    err.status = 429;
    throw err;
  }
}

export async function fetchWithReliability(
  upstream: string,
  tenantId: string,
  url: string,
  opts: RequestInit & { retries?: number; timeoutMs?: number } = {}
) {
  const cb = circuitFor(upstream);
  const now = Date.now();

  if (cb.state === "open" && now < cb.nextTry) {
    const err: any = new Error("circuit open");
    err.status = 503;
    throw err;
  }

  checkRateLimit(upstream, tenantId);

  const retries = opts.retries ?? (opts.method === "GET" ? 2 : 0);
  const timeoutMs = opts.timeoutMs ?? 8000;

  const attempt = async (): Promise<Response> => {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(url, { ...opts, signal: controller.signal });
      if (!res.ok && res.status >= 500 && retries > 0) {
        throw new Error(`upstream ${upstream} ${res.status}`);
      }
      // Success path resets breaker
      cb.state = "closed";
      cb.failures = 0;
      return res;
    } catch (err: any) {
      cb.failures += 1;
      if (cb.failures >= 3) {
        cb.state = "open";
        cb.nextTry = Date.now() + 15_000;
      } else if (cb.state === "open" && now >= cb.nextTry) {
        cb.state = "half";
      }
      throw err;
    } finally {
      clearTimeout(timeout);
    }
  };

  for (let i = 0; i <= retries; i++) {
    try {
      return await attempt();
    } catch (err: any) {
      if (i === retries || err?.name === "AbortError") {
        log("warn", "reliability: upstream failure", { upstream, url, message: err?.message });
        throw err;
      }
      await new Promise((r) => setTimeout(r, 200 * Math.pow(2, i)));
    }
  }

  throw new Error("unreachable");
}

