import { evaluateFallback } from "../../services/api-gateway/src/fallbackEngine";

const sampleQuotes = [
  { id: "q1", airline_id: "ALPHA", airline_name: "Alpha Air", flight_number: "AA101", origin: "BLR", destination: "LHR", available_kg: 2000, price_usd: 1800, transit_time: 18 },
  { id: "q2", airline_id: "UNKNOWN", airline_name: "Unknown", flight_number: "UX201", origin: "BLR", destination: "LHR", available_kg: 1500, price_usd: 2500, transit_time: 20 },
];

describe("fallbackEngine", () => {
  it("returns pre-approved alternatives for broker within price/route limits", () => {
    const res = evaluateFallback("broker", sampleQuotes as any, 1000);
    expect(res).not.toBeNull();
    expect(res!.alternatives.length).toBeGreaterThan(0);
  });

  it("returns null when no eligible alternatives", () => {
    const res = evaluateFallback("broker", sampleQuotes.filter((q) => q.airline_id === "UNKNOWN") as any, 1000);
    expect(res).toBeNull();
  });
});

