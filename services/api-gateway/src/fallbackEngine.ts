import { approvalThresholds, normalizeRole } from "./rbac.middleware";
import { log } from "../../shared/logger";

export type Quote = {
  id: string;
  airline_id: string;
  airline_name: string;
  flight_number: string;
  origin: string;
  destination: string;
  available_kg: number;
  price_usd: number;
  transit_time: number;
};

export type FallbackResult = {
  alternatives: Quote[];
  reason: string;
  actions: string[];
};

const preApprovedCarriers = ["ALPHA", "BRAVO", "UPS", "FDX"];
const preApprovedRoutes = ["BLR-LHR", "JFK-LAX", "SIN-FRA", "HKG-FRA"];

export function evaluateFallback(role: string, quotes: Quote[], weight: number): FallbackResult | null {
  const normalized = normalizeRole(role);
  const thresholds = approvalThresholds[normalized] || approvalThresholds.forwarder;
  const maxPrice = thresholds.pricePerKg;

  const eligible = quotes.filter((q) => {
    const pricePerKg = q.price_usd / Math.max(weight, 1);
    const routeKey = `${q.origin}-${q.destination}`;
    return (
      pricePerKg <= maxPrice &&
      preApprovedCarriers.includes(q.airline_id) &&
      preApprovedRoutes.includes(routeKey)
    );
  });

  if (eligible.length === 0) return null;

  const alternatives = eligible.slice(0, 3);
  log("info", "fallback-selected", { role, count: alternatives.length });

  return {
    alternatives,
    reason: "Approver unavailable. Using pre-approved carriers/routes within your price limits.",
    actions: [
      "Book pre-approved option now (no approval needed).",
      "Adjust delivery date to widen options.",
      "Reduce requested weight to fit approval limits.",
    ],
  };
}

