/**
 * Booking Rules Playground (Demo Mode)
 * Simulate booking rules/thresholds and preview outcomes (no execution).
 * Access: Admin only
 * Gated by FEATURE_FLAG_DEMO_MODE
 */

import React, { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Play,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ArrowRight,
  Settings,
  Sliders,
  RefreshCw,
  Info,
} from "lucide-react";

type RuleConfig = {
  maxPricePerKg: number;
  maxWeight: number;
  allowedCarriers: string[];
  allowedRoutes: string[];
  requireApprovalAbove: number;
};

type SimulationRequest = {
  lane: string;
  weight: number;
  pricePerKg: number;
  carrier: string;
};

type SimulationResult = {
  request: SimulationRequest;
  outcome: "approved" | "denied" | "requires-approval" | "fallback-eligible";
  reason: string;
  matchedRule: string;
};

const defaultRules: RuleConfig = {
  maxPricePerKg: 2.0,
  maxWeight: 5000,
  allowedCarriers: ["ALPHA", "BRAVO", "CHARLIE", "DHL", "FDX"],
  allowedRoutes: ["BLR-LHR", "DEL-FRA", "SIN-JFK", "HKG-LAX"],
  requireApprovalAbove: 1500,
};

const sampleRequests: SimulationRequest[] = [
  { lane: "BLR → LHR", weight: 800, pricePerKg: 1.2, carrier: "ALPHA" },
  { lane: "DEL → FRA", weight: 2000, pricePerKg: 1.8, carrier: "BRAVO" },
  { lane: "SIN → JFK", weight: 3000, pricePerKg: 2.5, carrier: "CHARLIE" },
  { lane: "BOM → AMS", weight: 1000, pricePerKg: 1.5, carrier: "UNKNOWN" },
  { lane: "HKG → LAX", weight: 6000, pricePerKg: 1.1, carrier: "DHL" },
];

function simulateRules(rules: RuleConfig, request: SimulationRequest): SimulationResult {
  const laneKey = request.lane.replace(" → ", "-").replace("→", "-");

  // Check carrier
  if (!rules.allowedCarriers.includes(request.carrier)) {
    return {
      request,
      outcome: "denied",
      reason: `Carrier "${request.carrier}" is not in the allowed list.`,
      matchedRule: "allowedCarriers",
    };
  }

  // Check route
  if (!rules.allowedRoutes.includes(laneKey)) {
    return {
      request,
      outcome: "fallback-eligible",
      reason: `Route "${request.lane}" is not pre-approved. A fallback option may be offered.`,
      matchedRule: "allowedRoutes",
    };
  }

  // Check price
  if (request.pricePerKg > rules.maxPricePerKg) {
    return {
      request,
      outcome: "denied",
      reason: `Price $${request.pricePerKg.toFixed(2)}/kg exceeds max $${rules.maxPricePerKg.toFixed(2)}/kg.`,
      matchedRule: "maxPricePerKg",
    };
  }

  // Check weight
  if (request.weight > rules.maxWeight) {
    return {
      request,
      outcome: "requires-approval",
      reason: `Weight ${request.weight}kg exceeds max ${rules.maxWeight}kg. Approval required.`,
      matchedRule: "maxWeight",
    };
  }

  // Check approval threshold
  if (request.weight > rules.requireApprovalAbove) {
    return {
      request,
      outcome: "requires-approval",
      reason: `Weight ${request.weight}kg exceeds approval threshold of ${rules.requireApprovalAbove}kg.`,
      matchedRule: "requireApprovalAbove",
    };
  }

  return {
    request,
    outcome: "approved",
    reason: "All rules passed. Booking can proceed without approval.",
    matchedRule: "none",
  };
}

const outcomeConfig = {
  approved: { label: "Approved", color: "bg-emerald-50 text-emerald-700 border-emerald-100", icon: CheckCircle2 },
  denied: { label: "Denied", color: "bg-red-50 text-red-700 border-red-100", icon: XCircle },
  "requires-approval": { label: "Needs Approval", color: "bg-amber-50 text-amber-700 border-amber-100", icon: AlertTriangle },
  "fallback-eligible": { label: "Fallback Eligible", color: "bg-blue-50 text-blue-700 border-blue-100", icon: ArrowRight },
};

export const BookingRulesPlayground: React.FC = () => {
  const [rules, setRules] = useState<RuleConfig>(defaultRules);
  const [carrierInput, setCarrierInput] = useState(defaultRules.allowedCarriers.join(", "));
  const [routeInput, setRouteInput] = useState(defaultRules.allowedRoutes.join(", "));
  const [results, setResults] = useState<SimulationResult[]>([]);
  const [hasRun, setHasRun] = useState(false);

  const updateRules = (partial: Partial<RuleConfig>) => {
    setRules((prev) => ({ ...prev, ...partial }));
  };

  const runSimulation = () => {
    const updatedRules: RuleConfig = {
      ...rules,
      allowedCarriers: carrierInput.split(",").map((c) => c.trim().toUpperCase()).filter(Boolean),
      allowedRoutes: routeInput.split(",").map((r) => r.trim().toUpperCase().replace(" ", "")).filter(Boolean),
    };
    setRules(updatedRules);

    const newResults = sampleRequests.map((req) => simulateRules(updatedRules, req));
    setResults(newResults);
    setHasRun(true);
  };

  const resetRules = () => {
    setRules(defaultRules);
    setCarrierInput(defaultRules.allowedCarriers.join(", "));
    setRouteInput(defaultRules.allowedRoutes.join(", "));
    setResults([]);
    setHasRun(false);
  };

  const summary = useMemo(() => {
    if (results.length === 0) return null;
    return {
      approved: results.filter((r) => r.outcome === "approved").length,
      denied: results.filter((r) => r.outcome === "denied").length,
      needsApproval: results.filter((r) => r.outcome === "requires-approval").length,
      fallback: results.filter((r) => r.outcome === "fallback-eligible").length,
    };
  }, [results]);

  return (
    <div className="min-h-screen pt-24 pb-12 px-6 bg-white text-[#1A1A1A]">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-3">
            <h1 className="text-4xl md:text-5xl font-medium tracking-tight text-[#1A1A1A]">
              Booking Rules Playground
            </h1>
            <span className="px-2 py-0.5 bg-amber-100 text-amber-700 text-xs font-semibold rounded-full">
              Demo
            </span>
          </div>
          <p className="text-lg text-gray-500">
            Simulate booking rules and preview outcomes. No actual bookings are made.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Rules Editor */}
          <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-6">
              <div className="p-2 rounded-lg bg-gray-100">
                <Sliders size={18} className="text-gray-600" />
              </div>
              <h2 className="text-lg font-bold text-[#1A1A1A]">Rule Configuration</h2>
            </div>

            <div className="space-y-5">
              <div>
                <label className="text-xs text-gray-500 uppercase tracking-wider block mb-2 font-semibold">
                  Max Price per kg ($)
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={rules.maxPricePerKg}
                  onChange={(e) => updateRules({ maxPricePerKg: parseFloat(e.target.value) || 0 })}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm text-[#1A1A1A] focus:outline-none focus:border-[#1A1A1A] focus:ring-1 focus:ring-[#1A1A1A]"
                />
              </div>

              <div>
                <label className="text-xs text-gray-500 uppercase tracking-wider block mb-2 font-semibold">
                  Max Weight (kg)
                </label>
                <input
                  type="number"
                  value={rules.maxWeight}
                  onChange={(e) => updateRules({ maxWeight: parseInt(e.target.value) || 0 })}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm text-[#1A1A1A] focus:outline-none focus:border-[#1A1A1A] focus:ring-1 focus:ring-[#1A1A1A]"
                />
              </div>

              <div>
                <label className="text-xs text-gray-500 uppercase tracking-wider block mb-2 font-semibold">
                  Approval Required Above (kg)
                </label>
                <input
                  type="number"
                  value={rules.requireApprovalAbove}
                  onChange={(e) => updateRules({ requireApprovalAbove: parseInt(e.target.value) || 0 })}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm text-[#1A1A1A] focus:outline-none focus:border-[#1A1A1A] focus:ring-1 focus:ring-[#1A1A1A]"
                />
              </div>

              <div>
                <label className="text-xs text-gray-500 uppercase tracking-wider block mb-2 font-semibold">
                  Allowed Carriers (comma-separated)
                </label>
                <input
                  type="text"
                  value={carrierInput}
                  onChange={(e) => setCarrierInput(e.target.value)}
                  placeholder="ALPHA, BRAVO, CHARLIE"
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm text-[#1A1A1A] focus:outline-none focus:border-[#1A1A1A] focus:ring-1 focus:ring-[#1A1A1A]"
                />
              </div>

              <div>
                <label className="text-xs text-gray-500 uppercase tracking-wider block mb-2 font-semibold">
                  Pre-approved Routes (comma-separated, e.g., BLR-LHR)
                </label>
                <input
                  type="text"
                  value={routeInput}
                  onChange={(e) => setRouteInput(e.target.value)}
                  placeholder="BLR-LHR, DEL-FRA, SIN-JFK"
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm text-[#1A1A1A] focus:outline-none focus:border-[#1A1A1A] focus:ring-1 focus:ring-[#1A1A1A]"
                />
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={runSimulation}
                className="flex-1 px-6 py-3 bg-[#1A1A1A] text-white rounded-xl font-medium hover:bg-black transition-colors flex items-center justify-center gap-2"
              >
                <Play size={18} />
                Run Simulation
              </button>
              <button
                onClick={resetRules}
                className="px-4 py-3 bg-gray-100 text-gray-700 rounded-xl font-medium hover:bg-gray-200 transition-colors flex items-center gap-2"
              >
                <RefreshCw size={16} />
                Reset
              </button>
            </div>
          </div>

          {/* Results Panel */}
          <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-6">
              <div className="p-2 rounded-lg bg-blue-50">
                <Settings size={18} className="text-blue-600" />
              </div>
              <h2 className="text-lg font-bold text-[#1A1A1A]">Simulation Results</h2>
            </div>

            {!hasRun && (
              <div className="text-center py-12">
                <Info size={48} className="text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">Configure rules and click "Run Simulation" to see outcomes.</p>
                <p className="text-sm text-gray-400 mt-2">
                  Sample requests will be evaluated against your rules.
                </p>
              </div>
            )}

            {hasRun && summary && (
              <>
                {/* Summary */}
                <div className="grid grid-cols-4 gap-2 mb-6">
                  <div className="bg-emerald-50 rounded-xl p-3 text-center">
                    <div className="text-lg font-bold text-emerald-700">{summary.approved}</div>
                    <div className="text-xs text-emerald-600">Approved</div>
                  </div>
                  <div className="bg-red-50 rounded-xl p-3 text-center">
                    <div className="text-lg font-bold text-red-700">{summary.denied}</div>
                    <div className="text-xs text-red-600">Denied</div>
                  </div>
                  <div className="bg-amber-50 rounded-xl p-3 text-center">
                    <div className="text-lg font-bold text-amber-700">{summary.needsApproval}</div>
                    <div className="text-xs text-amber-600">Approval</div>
                  </div>
                  <div className="bg-blue-50 rounded-xl p-3 text-center">
                    <div className="text-lg font-bold text-blue-700">{summary.fallback}</div>
                    <div className="text-xs text-blue-600">Fallback</div>
                  </div>
                </div>

                {/* Results List */}
                <div className="space-y-3 max-h-[400px] overflow-y-auto">
                  {results.map((result, idx) => {
                    const config = outcomeConfig[result.outcome];
                    const Icon = config.icon;

                    return (
                      <motion.div
                        key={idx}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.05 }}
                        className="bg-gray-50 rounded-xl p-4 border border-gray-100"
                      >
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <div className="text-sm font-semibold text-[#1A1A1A]">{result.request.lane}</div>
                            <div className="text-xs text-gray-500">
                              {result.request.weight}kg • ${result.request.pricePerKg.toFixed(2)}/kg • {result.request.carrier}
                            </div>
                          </div>
                          <div className={`px-2.5 py-1 rounded-full text-xs font-medium border flex items-center gap-1.5 ${config.color}`}>
                            <Icon size={12} />
                            {config.label}
                          </div>
                        </div>
                        <div className="text-xs text-gray-600 bg-white rounded-lg p-2 border border-gray-100">
                          {result.reason}
                          {result.matchedRule !== "none" && (
                            <span className="text-gray-400 ml-1">(Rule: {result.matchedRule})</span>
                          )}
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Disclaimer */}
        <div className="mt-6 bg-amber-50 border border-amber-100 rounded-xl p-4 flex items-start gap-3">
          <AlertTriangle size={20} className="text-amber-600 flex-shrink-0 mt-0.5" />
          <div>
            <div className="text-sm font-semibold text-amber-800">Demo Mode Only</div>
            <div className="text-xs text-amber-700">
              This playground simulates booking rules locally. No actual bookings, approvals, or backend calls are made.
              Use this to understand how rule changes would affect booking outcomes.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

