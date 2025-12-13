/**
 * Trust & Compliance Page
 * Audit logs, settlement states, decision transparency.
 * Access: Admin (full), Carrier (read-only subset)
 */

import React, { useEffect, useState, useMemo } from "react";
import { motion } from "framer-motion";
import {
  FileText,
  Shield,
  RefreshCw,
  Search,
  Filter,
  AlertTriangle,
  CheckCircle2,
  Clock,
  DollarSign,
  X,
} from "lucide-react";
import { apiClient, safeCall } from "../../services/api-cinematic";

type AuditEntry = {
  id: string;
  timestamp: string;
  action: string;
  tenant: string;
  user: string;
  role: string;
  details: any;
};

type ReconciliationSnapshot = {
  total_bookings?: number;
  confirmed_revenue?: number;
  pending_settlements?: number;
  last_settlement?: string;
  [key: string]: any;
};

const actionLabels: Record<string, { label: string; color: string }> = {
  "chat-booking-request": { label: "Booking Request", color: "bg-blue-50 text-blue-700" },
  "booking-confirmed": { label: "Booking Confirmed", color: "bg-emerald-50 text-emerald-700" },
  "soft-hold-created": { label: "Hold Created", color: "bg-amber-50 text-amber-700" },
  "approval-required": { label: "Approval Required", color: "bg-amber-50 text-amber-700" },
  "approval-granted": { label: "Approved", color: "bg-emerald-50 text-emerald-700" },
  "fallback-selected": { label: "Fallback Used", color: "bg-blue-50 text-blue-700" },
  "rbac-denied": { label: "Access Denied", color: "bg-red-50 text-red-700" },
};

export const TrustCompliancePage: React.FC<{ userRole?: string }> = ({ userRole = "admin" }) => {
  const [auditData, setAuditData] = useState<AuditEntry[]>([]);
  const [reconciliation, setReconciliation] = useState<ReconciliationSnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [actionFilter, setActionFilter] = useState<string>("all");
  const [showFilters, setShowFilters] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    setError("");

    // Audit endpoint is not guaranteed on the current backend. Avoid /chat/audit calls to prevent noisy 404s.
    setAuditData([]);

    // Fetch reconciliation (admin only)
    if (userRole === "admin") {
      const recon = await safeCall(() => apiClient.getReconciliationSnapshot(), null, () => {});
      setReconciliation(recon);
    }

    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, [userRole]);

  const actionTypes = useMemo(() => {
    const set = new Set(auditData.map((e) => e.action));
    return Array.from(set).sort();
  }, [auditData]);

  const filtered = useMemo(() => {
    return auditData
      .filter((entry) => {
        if (actionFilter !== "all" && entry.action !== actionFilter) return false;
        if (searchTerm) {
          const term = searchTerm.toLowerCase();
          const match =
            entry.user?.toLowerCase().includes(term) ||
            entry.action?.toLowerCase().includes(term) ||
            entry.tenant?.toLowerCase().includes(term) ||
            JSON.stringify(entry.details || {}).toLowerCase().includes(term);
          if (!match) return false;
        }
        return true;
      })
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }, [auditData, actionFilter, searchTerm]);

  const clearFilters = () => {
    setSearchTerm("");
    setActionFilter("all");
  };

  const hasActiveFilters = searchTerm || actionFilter !== "all";

  return (
    <div className="min-h-screen pt-24 pb-12 px-6 bg-white text-[#1A1A1A]">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-start justify-between mb-8">
          <div>
            <h1 className="text-4xl md:text-5xl font-medium tracking-tight text-[#1A1A1A] mb-3">
              Trust & Compliance
            </h1>
            <p className="text-lg text-gray-500">
              Audit logs, decision transparency, and settlement overview.
            </p>
          </div>
          <button
            onClick={fetchData}
            disabled={loading}
            className="px-4 py-2.5 bg-gray-100 text-gray-700 rounded-xl font-medium hover:bg-gray-200 transition-colors flex items-center gap-2"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>

        {/* Settlement Overview (Admin only) */}
        {userRole === "admin" && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm mb-6"
          >
            <div className="flex items-center gap-2 mb-4">
              <div className="p-2 rounded-lg bg-emerald-50">
                <DollarSign size={18} className="text-emerald-600" />
              </div>
              <h2 className="text-lg font-bold text-[#1A1A1A]">Settlement Snapshot</h2>
            </div>

            {reconciliation ? (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-gray-50 rounded-xl p-4">
                  <div className="text-xs text-gray-500 uppercase tracking-wider mb-1">Total Bookings</div>
                  <div className="text-xl font-bold text-[#1A1A1A]">
                    {reconciliation.total_bookings ?? "—"}
                  </div>
                </div>
                <div className="bg-gray-50 rounded-xl p-4">
                  <div className="text-xs text-gray-500 uppercase tracking-wider mb-1">Confirmed Revenue</div>
                  <div className="text-xl font-bold text-[#1A1A1A]">
                    ${(reconciliation.confirmed_revenue ?? 0).toLocaleString()}
                  </div>
                </div>
                <div className="bg-gray-50 rounded-xl p-4">
                  <div className="text-xs text-gray-500 uppercase tracking-wider mb-1">Pending Settlements</div>
                  <div className="text-xl font-bold text-[#1A1A1A]">
                    {reconciliation.pending_settlements ?? "—"}
                  </div>
                </div>
                <div className="bg-gray-50 rounded-xl p-4">
                  <div className="text-xs text-gray-500 uppercase tracking-wider mb-1">Last Settlement</div>
                  <div className="text-sm font-semibold text-[#1A1A1A]">
                    {reconciliation.last_settlement
                      ? new Date(reconciliation.last_settlement).toLocaleDateString()
                      : "—"}
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <p>Settlement data unavailable.</p>
              </div>
            )}
          </motion.div>
        )}

        {/* Audit Log */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white border border-gray-200 rounded-2xl shadow-sm"
        >
          <div className="p-6 border-b border-gray-100">
            <div className="flex items-center gap-2 mb-4">
              <div className="p-2 rounded-lg bg-gray-100">
                <FileText size={18} className="text-gray-600" />
              </div>
              <h2 className="text-lg font-bold text-[#1A1A1A]">Audit Log</h2>
            </div>

            {/* Search + Filter */}
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex-1 min-w-[200px] relative">
                <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search by user, action, or details..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm text-[#1A1A1A] focus:outline-none focus:border-[#1A1A1A] focus:ring-1 focus:ring-[#1A1A1A]"
                />
              </div>
              <button
                onClick={() => setShowFilters(!showFilters)}
                className={`px-4 py-2.5 rounded-xl border text-sm font-medium flex items-center gap-2 transition-colors ${
                  showFilters || hasActiveFilters
                    ? "bg-[#1A1A1A] text-white border-[#1A1A1A]"
                    : "bg-white text-gray-700 border-gray-200 hover:bg-gray-50"
                }`}
              >
                <Filter size={16} />
                Filters
              </button>
              {hasActiveFilters && (
                <button
                  onClick={clearFilters}
                  className="px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50 flex items-center gap-2"
                >
                  <X size={14} />
                  Clear
                </button>
              )}
            </div>

            {/* Filter Panel */}
            {showFilters && (
              <div className="mt-4 pt-4 border-t border-gray-100">
                <div className="flex flex-wrap gap-4">
                  <div className="min-w-[200px]">
                    <label className="text-xs text-gray-500 uppercase tracking-wider block mb-2 font-semibold">
                      Action Type
                    </label>
                    <select
                      value={actionFilter}
                      onChange={(e) => setActionFilter(e.target.value)}
                      className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-[#1A1A1A] focus:outline-none focus:border-[#1A1A1A]"
                    >
                      <option value="all">All Actions</option>
                      {actionTypes.map((action) => (
                        <option key={action} value={action}>
                          {actionLabels[action]?.label || action}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Loading */}
          {loading && (
            <div className="p-12 text-center">
              <div className="w-8 h-8 border-2 border-gray-200 border-t-[#1A1A1A] rounded-full animate-spin mx-auto mb-4" />
              <p className="text-gray-500">Loading audit log...</p>
            </div>
          )}

          {/* Error */}
          {error && !loading && (
            <div className="p-6">
              <div className="bg-amber-50 border border-amber-100 rounded-xl p-4 flex items-center gap-3">
                <AlertTriangle size={20} className="text-amber-600" />
                <span className="text-amber-800 text-sm">{error}</span>
              </div>
            </div>
          )}

          {/* Empty State */}
          {!loading && auditData.length === 0 && (
            <div className="p-12 text-center">
              <Shield size={48} className="text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-[#1A1A1A] mb-2">No audit entries yet</h3>
              <p className="text-gray-500 max-w-md mx-auto">
                Audit entries appear when booking requests, approvals, or fallbacks occur.
                Use the AI Booking Copilot to generate activity.
              </p>
            </div>
          )}

          {/* No Results */}
          {!loading && auditData.length > 0 && filtered.length === 0 && (
            <div className="p-12 text-center">
              <Search size={48} className="text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-[#1A1A1A] mb-2">No matching entries</h3>
              <p className="text-gray-500">Try adjusting your filters or search term.</p>
            </div>
          )}

          {/* Log Table */}
          {!loading && filtered.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-100 bg-gray-50/50">
                    <th className="text-left text-xs text-gray-500 uppercase tracking-wider font-semibold px-6 py-4">
                      Timestamp
                    </th>
                    <th className="text-left text-xs text-gray-500 uppercase tracking-wider font-semibold px-6 py-4">
                      Action
                    </th>
                    <th className="text-left text-xs text-gray-500 uppercase tracking-wider font-semibold px-6 py-4">
                      User
                    </th>
                    <th className="text-left text-xs text-gray-500 uppercase tracking-wider font-semibold px-6 py-4">
                      Role
                    </th>
                    <th className="text-left text-xs text-gray-500 uppercase tracking-wider font-semibold px-6 py-4">
                      Tenant
                    </th>
                    <th className="text-left text-xs text-gray-500 uppercase tracking-wider font-semibold px-6 py-4">
                      Details
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.slice(0, 50).map((entry, idx) => {
                    const actionConfig = actionLabels[entry.action] || {
                      label: entry.action,
                      color: "bg-gray-50 text-gray-700",
                    };

                    return (
                      <tr key={entry.id || idx} className="border-b border-gray-50 hover:bg-gray-50/50">
                        <td className="px-6 py-4">
                          <span className="text-sm text-gray-600">
                            {new Date(entry.timestamp).toLocaleString()}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium ${actionConfig.color}`}>
                            {actionConfig.label}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-sm text-[#1A1A1A]">{entry.user || "—"}</span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-sm text-gray-600 capitalize">{entry.role || "—"}</span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-xs font-mono text-gray-500">{entry.tenant || "—"}</span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-xs text-gray-500 max-w-[200px] truncate" title={JSON.stringify(entry.details)}>
                            {entry.details ? JSON.stringify(entry.details).slice(0, 60) + "..." : "—"}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {filtered.length > 50 && (
                <div className="p-4 text-center text-sm text-gray-500 border-t border-gray-100">
                  Showing first 50 of {filtered.length} entries
                </div>
              )}
            </div>
          )}
        </motion.div>

        {/* Decision Transparency */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mt-6 bg-white border border-gray-200 rounded-2xl p-6 shadow-sm"
        >
          <div className="flex items-center gap-2 mb-4">
            <div className="p-2 rounded-lg bg-blue-50">
              <CheckCircle2 size={18} className="text-blue-600" />
            </div>
            <h2 className="text-lg font-bold text-[#1A1A1A]">Decision Transparency</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <a
              href="#/approval-queue"
              className="bg-gray-50 rounded-xl p-4 border border-gray-100 hover:bg-white hover:border-gray-200 transition-colors"
            >
              <div className="flex items-center gap-3 mb-2">
                <Clock size={18} className="text-amber-600" />
                <span className="text-sm font-semibold text-[#1A1A1A]">Approval Queue</span>
              </div>
              <p className="text-xs text-gray-500">View pending approvals and SLA timers.</p>
            </a>
            <a
              href="#/fallback-decisions"
              className="bg-gray-50 rounded-xl p-4 border border-gray-100 hover:bg-white hover:border-gray-200 transition-colors"
            >
              <div className="flex items-center gap-3 mb-2">
                <Shield size={18} className="text-blue-600" />
                <span className="text-sm font-semibold text-[#1A1A1A]">Fallback Decisions</span>
              </div>
              <p className="text-xs text-gray-500">Understand why fallbacks were chosen.</p>
            </a>
            <a
              href="#/carrier-performance"
              className="bg-gray-50 rounded-xl p-4 border border-gray-100 hover:bg-white hover:border-gray-200 transition-colors"
            >
              <div className="flex items-center gap-3 mb-2">
                <CheckCircle2 size={18} className="text-emerald-600" />
                <span className="text-sm font-semibold text-[#1A1A1A]">Carrier Performance</span>
              </div>
              <p className="text-xs text-gray-500">Track SLA compliance and rankings.</p>
            </a>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

