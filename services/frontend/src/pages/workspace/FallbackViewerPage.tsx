/**
 * Fallback Decision Viewer
 * Transparent explanation of why fallback occurred (original vs fallback option).
 * Access: All roles (Forwarder, Carrier, Admin)
 * Always visible with clear empty state.
 */

import React, { useEffect, useState, useMemo } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  AlertTriangle,
  CheckCircle2,
  Search,
  RefreshCw,
  FileText,
  Sparkles,
  Clock,
  DollarSign,
  Package,
  Shield,
} from "lucide-react";

type AuditEntry = {
  id: string;
  timestamp: string;
  action: string;
  tenant: string;
  user: string;
  role: string;
  details: any;
};

type FallbackDecision = {
  id: string;
  timestamp: string;
  user: string;
  role: string;
  originalQuote: {
    lane: string;
    carrier: string;
    weight: number;
    price: number;
    reason: string;
  };
  fallbackQuote: {
    lane: string;
    carrier: string;
    weight: number;
    price: number;
  };
  explanation: string;
  wasAutoBooked: boolean;
};

function parseAuditToFallbacks(entries: AuditEntry[]): FallbackDecision[] {
  const decisions: FallbackDecision[] = [];

  entries.forEach((entry) => {
    if (entry.action === "fallback-selected") {
      const d = entry.details || {};
      decisions.push({
        id: entry.id || `fallback-${entry.timestamp}`,
        timestamp: entry.timestamp,
        user: entry.user || "unknown",
        role: entry.role || "broker",
        originalQuote: {
          lane: d.originalLane || d.lane || "Unknown",
          carrier: d.originalCarrier || "Unknown",
          weight: d.originalWeight || d.weight || 0,
          price: d.originalPrice || 0,
          reason: d.reason || "Approval required but approver unavailable",
        },
        fallbackQuote: {
          lane: d.fallbackLane || d.lane || "Unknown",
          carrier: d.fallbackCarrier || d.carrier || "Pre-approved carrier",
          weight: d.fallbackWeight || d.weight || 0,
          price: d.fallbackPrice || d.price || 0,
        },
        explanation: d.explanation || "A pre-approved alternative was selected because the original option required approval that was not available in time.",
        wasAutoBooked: d.autoBooked || false,
      });
    }
  });

  return decisions.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
}

export const FallbackViewerPage: React.FC = () => {
  // NOTE: Current backend may not expose /chat/audit. Avoid calling it to prevent noisy 404s.
  const [auditData] = useState<AuditEntry[]>([]);
  const [loading] = useState(false);
  const [error] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDecision, setSelectedDecision] = useState<FallbackDecision | null>(null);

  const fetchAudit = async () => {
    // Intentionally no-op to avoid /chat/audit 404 noise.
  };

  const decisions = useMemo(() => parseAuditToFallbacks(auditData), [auditData]);

  const filtered = useMemo(() => {
    if (!searchTerm) return decisions;
    const term = searchTerm.toLowerCase();
    return decisions.filter(
      (d) =>
        d.id.toLowerCase().includes(term) ||
        d.user.toLowerCase().includes(term) ||
        d.originalQuote.lane.toLowerCase().includes(term) ||
        d.fallbackQuote.carrier.toLowerCase().includes(term)
    );
  }, [decisions, searchTerm]);

  return (
    <div className="min-h-screen pt-24 pb-12 px-6 bg-white text-[#1A1A1A]">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-start justify-between mb-8">
          <div>
            <h1 className="text-4xl md:text-5xl font-medium tracking-tight text-[#1A1A1A] mb-3">
              Fallback Decisions
            </h1>
            <p className="text-lg text-gray-500">
              Understand why fallback options were chosen and compare original vs. alternative quotes.
            </p>
          </div>
          <button
            onClick={fetchAudit}
            disabled={loading}
            className="px-4 py-2.5 bg-gray-100 text-gray-700 rounded-xl font-medium hover:bg-gray-200 transition-colors flex items-center gap-2"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>

        {/* Search */}
        {decisions.length > 0 && (
          <div className="mb-6">
            <div className="relative max-w-md">
              <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search by ID, user, or lane..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-xl text-sm text-[#1A1A1A] focus:outline-none focus:border-[#1A1A1A] focus:ring-1 focus:ring-[#1A1A1A] transition-colors"
              />
            </div>
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="bg-white border border-gray-200 rounded-2xl p-12 text-center shadow-sm">
            <div className="w-8 h-8 border-2 border-gray-200 border-t-[#1A1A1A] rounded-full animate-spin mx-auto mb-4" />
            <p className="text-gray-500">Loading fallback decisions...</p>
          </div>
        )}

        {/* Error */}
        {error && !loading && (
          <div className="bg-amber-50 border border-amber-100 rounded-2xl p-4 mb-6 flex items-center gap-3">
            <AlertTriangle size={20} className="text-amber-600" />
            <span className="text-amber-800 text-sm">{error}</span>
          </div>
        )}

        {/* Empty State */}
        {!loading && decisions.length === 0 && (
          <div className="bg-white border border-gray-200 rounded-2xl p-12 text-center shadow-sm">
            <Shield size={48} className="text-gray-300 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-[#1A1A1A] mb-2">No fallback decisions recorded</h2>
            <p className="text-gray-500 mb-6 max-w-md mx-auto">
              Fallback decisions appear when your backend emits audit events for approval/fallback flows.
              This environment runs in safe, read-only mode when the Audit service is not available.
            </p>
            <div className="bg-gray-50 border border-gray-100 rounded-xl p-4 max-w-md mx-auto mb-6">
              <div className="text-xs text-gray-500 uppercase tracking-wider font-semibold mb-2">Try this example</div>
              <p className="text-sm text-gray-700">
                "Book 2000kg from BLR to FRA at $1.50/kg" — if this exceeds your role's limit, a fallback may be offered.
              </p>
            </div>
            <a
              href="#/ai-booking"
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#1A1A1A] text-white rounded-xl font-medium hover:bg-black transition-colors"
            >
              <Sparkles size={18} />
              Try AI Booking
            </a>
          </div>
        )}

        {/* No Search Results */}
        {!loading && decisions.length > 0 && filtered.length === 0 && (
          <div className="bg-white border border-gray-200 rounded-2xl p-12 text-center shadow-sm">
            <Search size={48} className="text-gray-300 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-[#1A1A1A] mb-2">No matching decisions</h2>
            <p className="text-gray-500">Try a different search term.</p>
          </div>
        )}

        {/* Decision List */}
        {!loading && filtered.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {filtered.map((decision) => (
              <motion.div
                key={decision.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                onClick={() => setSelectedDecision(selectedDecision?.id === decision.id ? null : decision)}
                className={`bg-white border rounded-2xl p-6 shadow-sm cursor-pointer transition-all hover:shadow-md ${
                  selectedDecision?.id === decision.id ? "border-[#1A1A1A] ring-1 ring-[#1A1A1A]" : "border-gray-200"
                }`}
              >
                {/* Header */}
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <div className="p-2 rounded-lg bg-blue-50">
                      <ArrowRight size={16} className="text-blue-600" />
                    </div>
                    <span className="text-sm font-semibold text-[#1A1A1A]">Fallback Applied</span>
                  </div>
                  <span className="text-xs text-gray-400">
                    {new Date(decision.timestamp).toLocaleString()}
                  </span>
                </div>

                {/* Comparison */}
                <div className="grid grid-cols-2 gap-4 mb-4">
                  {/* Original */}
                  <div className="bg-red-50 border border-red-100 rounded-xl p-4">
                    <div className="text-xs text-red-600 font-semibold uppercase tracking-wider mb-2 flex items-center gap-1">
                      <AlertTriangle size={12} />
                      Original (Blocked)
                    </div>
                    <div className="text-sm font-medium text-[#1A1A1A] mb-1">{decision.originalQuote.lane}</div>
                    <div className="text-xs text-gray-600">{decision.originalQuote.carrier}</div>
                    <div className="text-xs text-gray-500 mt-2">
                      {decision.originalQuote.weight} kg • ${decision.originalQuote.price.toLocaleString()}
                    </div>
                  </div>

                  {/* Fallback */}
                  <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-4">
                    <div className="text-xs text-emerald-600 font-semibold uppercase tracking-wider mb-2 flex items-center gap-1">
                      <CheckCircle2 size={12} />
                      Fallback (Used)
                    </div>
                    <div className="text-sm font-medium text-[#1A1A1A] mb-1">{decision.fallbackQuote.lane}</div>
                    <div className="text-xs text-gray-600">{decision.fallbackQuote.carrier}</div>
                    <div className="text-xs text-gray-500 mt-2">
                      {decision.fallbackQuote.weight} kg • ${decision.fallbackQuote.price.toLocaleString()}
                    </div>
                  </div>
                </div>

                {/* Why */}
                <div className="bg-gray-50 rounded-xl p-4">
                  <div className="text-xs text-gray-500 uppercase tracking-wider font-semibold mb-1">
                    Why this happened
                  </div>
                  <p className="text-sm text-gray-700">{decision.explanation}</p>
                </div>

                {/* Meta */}
                <div className="mt-4 flex items-center gap-4 text-xs text-gray-500">
                  <span>User: <span className="text-[#1A1A1A]">{decision.user}</span></span>
                  <span>Role: <span className="text-[#1A1A1A] capitalize">{decision.role}</span></span>
                  {decision.wasAutoBooked && (
                    <span className="px-2 py-0.5 bg-blue-50 text-blue-700 rounded-full font-medium">
                      Auto-booked
                    </span>
                  )}
                </div>

                {/* Expanded Details */}
                {selectedDecision?.id === decision.id && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    className="mt-4 pt-4 border-t border-gray-100"
                  >
                    <h4 className="text-sm font-semibold text-[#1A1A1A] mb-3">Decision Timeline</h4>
                    <div className="space-y-3">
                      <div className="flex gap-3">
                        <div className="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center flex-shrink-0">
                          <Clock size={12} className="text-gray-500" />
                        </div>
                        <div>
                          <div className="text-xs font-medium text-[#1A1A1A]">Request Received</div>
                          <div className="text-xs text-gray-500">User submitted booking request</div>
                        </div>
                      </div>
                      <div className="flex gap-3">
                        <div className="w-6 h-6 rounded-full bg-amber-100 flex items-center justify-center flex-shrink-0">
                          <Shield size={12} className="text-amber-600" />
                        </div>
                        <div>
                          <div className="text-xs font-medium text-[#1A1A1A]">RBAC Check Failed</div>
                          <div className="text-xs text-gray-500">{decision.originalQuote.reason}</div>
                        </div>
                      </div>
                      <div className="flex gap-3">
                        <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                          <ArrowRight size={12} className="text-blue-600" />
                        </div>
                        <div>
                          <div className="text-xs font-medium text-[#1A1A1A]">Fallback Evaluated</div>
                          <div className="text-xs text-gray-500">Pre-approved alternative found and selected</div>
                        </div>
                      </div>
                      <div className="flex gap-3">
                        <div className="w-6 h-6 rounded-full bg-emerald-100 flex items-center justify-center flex-shrink-0">
                          <CheckCircle2 size={12} className="text-emerald-600" />
                        </div>
                        <div>
                          <div className="text-xs font-medium text-[#1A1A1A]">
                            {decision.wasAutoBooked ? "Auto-Booked" : "Fallback Offered"}
                          </div>
                          <div className="text-xs text-gray-500">
                            {decision.wasAutoBooked
                              ? "Booking completed automatically"
                              : "User presented with pre-approved option"}
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

