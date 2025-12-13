/**
 * Approval Queue & SLA Monitor
 * View pending approvals, SLA countdown, escalations.
 * Access: Admin, Carrier
 * Always visible with clear empty state.
 */

import React, { useEffect, useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Clock,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  RefreshCw,
  ArrowRight,
  FileText,
  Hourglass,
  Sparkles,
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

type ApprovalItem = {
  id: string;
  timestamp: string;
  requester: string;
  role: string;
  lane: string;
  weight: number;
  pricePerKg: number;
  status: "pending" | "approved" | "expired" | "fallback-used";
  slaDeadline: string;
  explanation?: string;
  fallbackUsed?: boolean;
};

function parseAuditToApprovals(entries: AuditEntry[]): ApprovalItem[] {
  const approvals: ApprovalItem[] = [];

  entries.forEach((entry) => {
    if (entry.action === "soft-hold-created" || entry.action === "approval-required") {
      const d = entry.details || {};
      approvals.push({
        id: entry.id || `approval-${entry.timestamp}`,
        timestamp: entry.timestamp,
        requester: entry.user || "unknown",
        role: entry.role || "broker",
        lane: d.lane || d.origin && d.destination ? `${d.origin} → ${d.destination}` : "Unknown",
        weight: d.weight || d.amount_kg || 0,
        pricePerKg: d.pricePerKg || d.price_usd ? d.price_usd / (d.weight || 1) : 0,
        status: "pending",
        slaDeadline: new Date(new Date(entry.timestamp).getTime() + 4 * 60 * 60 * 1000).toISOString(),
        explanation: d.reason || d.explanation,
      });
    }

    if (entry.action === "approval-granted" || entry.action === "booking-confirmed") {
      const match = approvals.find((a) => a.requester === entry.user && a.status === "pending");
      if (match) match.status = "approved";
    }

    if (entry.action === "fallback-selected") {
      const match = approvals.find((a) => a.requester === entry.user && a.status === "pending");
      if (match) {
        match.status = "fallback-used";
        match.fallbackUsed = true;
      }
    }
  });

  // Mark expired based on SLA
  const now = Date.now();
  approvals.forEach((a) => {
    if (a.status === "pending" && new Date(a.slaDeadline).getTime() < now) {
      a.status = "expired";
    }
  });

  return approvals.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
}

function formatTimeRemaining(deadline: string): string {
  const diff = new Date(deadline).getTime() - Date.now();
  if (diff <= 0) return "Expired";
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  if (hours > 0) return `${hours}h ${mins}m`;
  return `${mins}m`;
}

const statusConfig = {
  pending: { label: "Pending", color: "bg-amber-50 text-amber-700 border-amber-100", icon: Hourglass },
  approved: { label: "Approved", color: "bg-emerald-50 text-emerald-700 border-emerald-100", icon: CheckCircle2 },
  expired: { label: "Expired", color: "bg-red-50 text-red-700 border-red-100", icon: XCircle },
  "fallback-used": { label: "Fallback Used", color: "bg-blue-50 text-blue-700 border-blue-100", icon: ArrowRight },
};

export const ApprovalQueuePage: React.FC = () => {
  // NOTE: Current backend may not expose /chat/audit. To avoid noisy 404s, we keep this page
  // fully functional as a UI shell with clear empty states, without making /chat/* requests.
  const [auditData] = useState<AuditEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [error] = useState("");
  const [activeTab, setActiveTab] = useState<"pending" | "approved" | "expired" | "fallback-used" | "all">("all");
  const [selectedItem, setSelectedItem] = useState<ApprovalItem | null>(null);

  const fetchAudit = async () => {
    // Intentionally no-op to avoid /chat/audit 404 noise.
  };

  const approvals = useMemo(() => parseAuditToApprovals(auditData), [auditData]);

  const filtered = useMemo(() => {
    if (activeTab === "all") return approvals;
    return approvals.filter((a) => a.status === activeTab);
  }, [approvals, activeTab]);

  const counts = useMemo(() => {
    return {
      pending: approvals.filter((a) => a.status === "pending").length,
      approved: approvals.filter((a) => a.status === "approved").length,
      expired: approvals.filter((a) => a.status === "expired").length,
      fallbackUsed: approvals.filter((a) => a.status === "fallback-used").length,
    };
  }, [approvals]);

  const tabs = [
    { id: "all", label: "All", count: approvals.length },
    { id: "pending", label: "Pending", count: counts.pending },
    { id: "approved", label: "Approved", count: counts.approved },
    { id: "expired", label: "Expired", count: counts.expired },
    { id: "fallback-used", label: "Fallback Used", count: counts.fallbackUsed },
  ];

  return (
    <div className="min-h-screen pt-24 pb-12 px-6 bg-white text-[#1A1A1A]">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-start justify-between mb-8">
          <div>
            <h1 className="text-4xl md:text-5xl font-medium tracking-tight text-[#1A1A1A] mb-3">
              Approval Queue
            </h1>
            <p className="text-lg text-gray-500">
              Monitor pending approvals, SLA timers, and escalations.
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

        {/* Tabs */}
        <div className="bg-white border border-gray-200 rounded-2xl p-2 mb-6 shadow-sm inline-flex gap-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors flex items-center gap-2 ${
                activeTab === tab.id
                  ? "bg-[#1A1A1A] text-white"
                  : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              {tab.label}
              <span
                className={`px-1.5 py-0.5 rounded-full text-xs ${
                  activeTab === tab.id ? "bg-white/20 text-white" : "bg-gray-100 text-gray-500"
                }`}
              >
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        {/* Loading */}
        {loading && (
          <div className="bg-white border border-gray-200 rounded-2xl p-12 text-center shadow-sm">
            <div className="w-8 h-8 border-2 border-gray-200 border-t-[#1A1A1A] rounded-full animate-spin mx-auto mb-4" />
            <p className="text-gray-500">Loading approval queue...</p>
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
        {!loading && approvals.length === 0 && (
          <div className="bg-white border border-gray-200 rounded-2xl p-12 text-center shadow-sm">
            <FileText size={48} className="text-gray-300 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-[#1A1A1A] mb-2">No pending approvals yet</h2>
            <p className="text-gray-500 mb-6 max-w-md mx-auto">
              Approval requests appear here when your backend is configured to emit approval events.
              This environment runs in safe, read-only mode when the Approval/Audit service is not available.
            </p>
            <a
              href="#/ai-booking"
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#1A1A1A] text-white rounded-xl font-medium hover:bg-black transition-colors"
            >
              <Sparkles size={18} />
              Open Booking Tools
            </a>
          </div>
        )}

        {/* No Results for Tab */}
        {!loading && approvals.length > 0 && filtered.length === 0 && (
          <div className="bg-white border border-gray-200 rounded-2xl p-12 text-center shadow-sm">
            <Clock size={48} className="text-gray-300 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-[#1A1A1A] mb-2">
              No {activeTab === "fallback-used" ? "fallback" : activeTab} approvals
            </h2>
            <p className="text-gray-500">Try selecting a different tab to see other approval states.</p>
          </div>
        )}

        {/* Approval List */}
        {!loading && filtered.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* List */}
            <div className="lg:col-span-2 space-y-3">
              {filtered.map((item) => {
                const config = statusConfig[item.status];
                const StatusIcon = config.icon;
                const timeRemaining = item.status === "pending" ? formatTimeRemaining(item.slaDeadline) : null;
                const isUrgent = timeRemaining && !timeRemaining.includes("h") && timeRemaining !== "Expired";

                return (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    onClick={() => setSelectedItem(item)}
                    className={`bg-white border rounded-xl p-5 shadow-sm cursor-pointer transition-all hover:shadow-md ${
                      selectedItem?.id === item.id ? "border-[#1A1A1A] ring-1 ring-[#1A1A1A]" : "border-gray-200"
                    }`}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className={`px-2.5 py-1 rounded-full text-xs font-medium border flex items-center gap-1.5 ${config.color}`}>
                          <StatusIcon size={12} />
                          {config.label}
                        </div>
                        {timeRemaining && (
                          <div
                            className={`px-2.5 py-1 rounded-full text-xs font-medium flex items-center gap-1.5 ${
                              isUrgent
                                ? "bg-red-50 text-red-700 border border-red-100"
                                : "bg-gray-50 text-gray-600 border border-gray-200"
                            }`}
                          >
                            <Clock size={12} />
                            {timeRemaining}
                          </div>
                        )}
                      </div>
                      <span className="text-xs text-gray-400">
                        {new Date(item.timestamp).toLocaleString()}
                      </span>
                    </div>

                    <div className="mb-2">
                      <span className="text-sm font-semibold text-[#1A1A1A]">{item.lane}</span>
                      <span className="text-sm text-gray-500 ml-2">• {item.weight} kg</span>
                    </div>

                    <div className="flex items-center gap-4 text-xs text-gray-500">
                      <span>Requester: <span className="text-[#1A1A1A]">{item.requester}</span></span>
                      <span>Role: <span className="text-[#1A1A1A] capitalize">{item.role}</span></span>
                      {item.pricePerKg > 0 && (
                        <span>Rate: <span className="text-[#1A1A1A]">${item.pricePerKg.toFixed(2)}/kg</span></span>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>

            {/* Detail Panel */}
            <div className="lg:col-span-1">
              <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm sticky top-24">
                {selectedItem ? (
                  <>
                    <h3 className="text-lg font-bold text-[#1A1A1A] mb-4">Approval Details</h3>
                    <div className="space-y-4">
                      <div>
                        <div className="text-xs text-gray-500 uppercase tracking-wider mb-1">Lane</div>
                        <div className="text-sm font-semibold text-[#1A1A1A]">{selectedItem.lane}</div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <div className="text-xs text-gray-500 uppercase tracking-wider mb-1">Weight</div>
                          <div className="text-sm font-semibold text-[#1A1A1A]">{selectedItem.weight} kg</div>
                        </div>
                        <div>
                          <div className="text-xs text-gray-500 uppercase tracking-wider mb-1">Rate</div>
                          <div className="text-sm font-semibold text-[#1A1A1A]">
                            ${selectedItem.pricePerKg.toFixed(2)}/kg
                          </div>
                        </div>
                      </div>
                      <div>
                        <div className="text-xs text-gray-500 uppercase tracking-wider mb-1">Requester</div>
                        <div className="text-sm text-[#1A1A1A]">{selectedItem.requester}</div>
                        <div className="text-xs text-gray-500 capitalize">{selectedItem.role}</div>
                      </div>
                      <div>
                        <div className="text-xs text-gray-500 uppercase tracking-wider mb-1">Status</div>
                        <div className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium border ${statusConfig[selectedItem.status].color}`}>
                          {statusConfig[selectedItem.status].label}
                        </div>
                      </div>
                      {selectedItem.explanation && (
                        <div>
                          <div className="text-xs text-gray-500 uppercase tracking-wider mb-1">Explanation</div>
                          <div className="text-sm text-gray-700 bg-gray-50 rounded-lg p-3">
                            {selectedItem.explanation}
                          </div>
                        </div>
                      )}
                      {selectedItem.fallbackUsed && (
                        <div className="bg-blue-50 border border-blue-100 rounded-lg p-3">
                          <div className="text-xs font-semibold text-blue-700 mb-1">Fallback Applied</div>
                          <div className="text-xs text-blue-600">
                            A pre-approved alternative was used because approval was unavailable.
                          </div>
                        </div>
                      )}
                    </div>
                  </>
                ) : (
                  <div className="text-center py-8">
                    <FileText size={32} className="text-gray-300 mx-auto mb-3" />
                    <p className="text-sm text-gray-500">Select an approval to view details</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

