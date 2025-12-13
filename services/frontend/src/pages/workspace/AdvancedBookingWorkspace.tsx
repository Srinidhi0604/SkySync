/**
 * Advanced Booking Workspace
 * Unified view of all bookings with filters, SLA indicators, and inline timeline preview.
 * Access: Forwarder, Carrier, Admin
 */

import React, { useEffect, useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  Filter,
  ChevronDown,
  ChevronRight,
  Clock,
  AlertTriangle,
  CheckCircle2,
  Package,
  Plane,
  X,
  RefreshCw,
} from "lucide-react";
import { apiClient, BookingUI, safeCall } from "../../services/api-cinematic";
import { ShipmentTimeline, mapBookingToTimeline } from "../../components/ShipmentTimeline";

type SLARisk = "on-track" | "at-risk" | "breached";

function computeSLARisk(booking: BookingUI): SLARisk {
  const created = new Date(booking.created_at).getTime();
  const now = Date.now();
  const hoursSinceCreated = (now - created) / (1000 * 60 * 60);
  if (booking.status === "DELIVERED" || booking.status === "CONFIRMED") return "on-track";
  if (booking.status === "CANCELLED") return "breached";
  if (hoursSinceCreated > 72) return "breached";
  if (hoursSinceCreated > 24) return "at-risk";
  return "on-track";
}

const riskColor = (risk: SLARisk) =>
  risk === "on-track"
    ? "bg-emerald-50 text-emerald-700 border-emerald-100"
    : risk === "at-risk"
    ? "bg-amber-50 text-amber-700 border-amber-100"
    : "bg-red-50 text-red-700 border-red-100";

const statusColor = (status: string) => {
  const s = status.toUpperCase();
  if (s === "CONFIRMED" || s === "DELIVERED") return "bg-emerald-50 text-emerald-700 border-emerald-100";
  if (s === "IN_TRANSIT") return "bg-blue-50 text-blue-700 border-blue-100";
  if (s === "PENDING") return "bg-amber-50 text-amber-700 border-amber-100";
  return "bg-gray-50 text-gray-700 border-gray-200";
};

export const AdvancedBookingWorkspace: React.FC = () => {
  const [bookings, setBookings] = useState<BookingUI[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Filters
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [riskFilter, setRiskFilter] = useState<SLARisk | "all">("all");
  const [carrierFilter, setCarrierFilter] = useState<string>("all");
  const [showFilters, setShowFilters] = useState(false);

  // Expanded row
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError("");
      const data = await safeCall(() => apiClient.listBookings({ limit: 100 }), [], (msg) => setError(msg));
      setBookings(data);
      setLoading(false);
    };
    load();
  }, []);

  const carriers = useMemo(() => {
    const set = new Set(bookings.map((b) => b.airline_id).filter(Boolean));
    return Array.from(set).sort();
  }, [bookings]);

  const filtered = useMemo(() => {
    return bookings.filter((b) => {
      if (statusFilter !== "all" && b.status.toUpperCase() !== statusFilter.toUpperCase()) return false;
      if (riskFilter !== "all" && computeSLARisk(b) !== riskFilter) return false;
      if (carrierFilter !== "all" && b.airline_id !== carrierFilter) return false;
      if (searchTerm) {
        const term = searchTerm.toLowerCase();
        const match =
          b.id.toLowerCase().includes(term) ||
          (b.origin || "").toLowerCase().includes(term) ||
          (b.destination || "").toLowerCase().includes(term) ||
          (b.airline_name || "").toLowerCase().includes(term);
        if (!match) return false;
      }
      return true;
    });
  }, [bookings, statusFilter, riskFilter, carrierFilter, searchTerm]);

  const clearFilters = () => {
    setSearchTerm("");
    setStatusFilter("all");
    setRiskFilter("all");
    setCarrierFilter("all");
  };

  const hasActiveFilters = searchTerm || statusFilter !== "all" || riskFilter !== "all" || carrierFilter !== "all";

  return (
    <div className="min-h-screen pt-24 pb-12 px-6 bg-white text-[#1A1A1A]">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl md:text-5xl font-medium tracking-tight text-[#1A1A1A] mb-3">
            Booking Workspace
          </h1>
          <p className="text-lg text-gray-500">
            Unified view of all bookings with filters, SLA health, and timeline preview.
          </p>
        </div>

        {/* Search + Filter Bar */}
        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm mb-6">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex-1 min-w-[200px] relative">
              <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search by ID, lane, or carrier..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm text-[#1A1A1A] focus:outline-none focus:border-[#1A1A1A] focus:ring-1 focus:ring-[#1A1A1A] transition-colors"
              />
            </div>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`px-4 py-3 rounded-xl border text-sm font-medium flex items-center gap-2 transition-colors ${
                showFilters || hasActiveFilters
                  ? "bg-[#1A1A1A] text-white border-[#1A1A1A]"
                  : "bg-white text-gray-700 border-gray-200 hover:bg-gray-50"
              }`}
            >
              <Filter size={16} />
              Filters
              {hasActiveFilters && (
                <span className="w-2 h-2 rounded-full bg-amber-400" />
              )}
            </button>
            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="px-4 py-3 rounded-xl border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50 flex items-center gap-2"
              >
                <X size={14} />
                Clear
              </button>
            )}
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-3 rounded-xl border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50 flex items-center gap-2"
            >
              <RefreshCw size={14} />
              Refresh
            </button>
          </div>

          {/* Expanded Filters */}
          <AnimatePresence>
            {showFilters && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
              >
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4 pt-4 border-t border-gray-100">
                  <div>
                    <label className="text-xs text-gray-500 uppercase tracking-wider block mb-2 font-semibold">
                      Status
                    </label>
                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-[#1A1A1A] focus:outline-none focus:border-[#1A1A1A]"
                    >
                      <option value="all">All Statuses</option>
                      <option value="PENDING">Pending</option>
                      <option value="CONFIRMED">Confirmed</option>
                      <option value="IN_TRANSIT">In Transit</option>
                      <option value="DELIVERED">Delivered</option>
                      <option value="CANCELLED">Cancelled</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs text-gray-500 uppercase tracking-wider block mb-2 font-semibold">
                      SLA Risk
                    </label>
                    <select
                      value={riskFilter}
                      onChange={(e) => setRiskFilter(e.target.value as SLARisk | "all")}
                      className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-[#1A1A1A] focus:outline-none focus:border-[#1A1A1A]"
                    >
                      <option value="all">All Risk Levels</option>
                      <option value="on-track">On Track</option>
                      <option value="at-risk">At Risk</option>
                      <option value="breached">Breached</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs text-gray-500 uppercase tracking-wider block mb-2 font-semibold">
                      Carrier
                    </label>
                    <select
                      value={carrierFilter}
                      onChange={(e) => setCarrierFilter(e.target.value)}
                      className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-[#1A1A1A] focus:outline-none focus:border-[#1A1A1A]"
                    >
                      <option value="all">All Carriers</option>
                      {carriers.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Results Summary */}
        <div className="flex items-center justify-between mb-4">
          <div className="text-sm text-gray-500">
            Showing <span className="font-semibold text-[#1A1A1A]">{filtered.length}</span> of{" "}
            <span className="font-semibold text-[#1A1A1A]">{bookings.length}</span> bookings
          </div>
        </div>

        {/* Loading */}
        {loading && (
          <div className="bg-white border border-gray-200 rounded-2xl p-12 text-center shadow-sm">
            <div className="w-8 h-8 border-2 border-gray-200 border-t-[#1A1A1A] rounded-full animate-spin mx-auto mb-4" />
            <p className="text-gray-500">Loading bookings...</p>
          </div>
        )}

        {/* Error */}
        {error && !loading && (
          <div className="bg-red-50 border border-red-100 rounded-2xl p-6 text-center">
            <AlertTriangle size={32} className="text-red-500 mx-auto mb-3" />
            <p className="text-red-700 font-medium">{error}</p>
            <p className="text-sm text-red-600 mt-1">Using cached or partial data if available.</p>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && bookings.length === 0 && (
          <div className="bg-white border border-gray-200 rounded-2xl p-12 text-center shadow-sm">
            <Package size={48} className="text-gray-300 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-[#1A1A1A] mb-2">No bookings yet</h2>
            <p className="text-gray-500 mb-6">Create your first booking to see it here.</p>
            <a
              href="#/bookings"
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#1A1A1A] text-white rounded-xl font-medium hover:bg-black transition-colors"
            >
              Go to Rate Search
            </a>
          </div>
        )}

        {/* No Results (with filters) */}
        {!loading && bookings.length > 0 && filtered.length === 0 && (
          <div className="bg-white border border-gray-200 rounded-2xl p-12 text-center shadow-sm">
            <Search size={48} className="text-gray-300 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-[#1A1A1A] mb-2">No matching bookings</h2>
            <p className="text-gray-500 mb-6">Try adjusting your filters or search term.</p>
            <button
              onClick={clearFilters}
              className="inline-flex items-center gap-2 px-6 py-3 bg-gray-100 text-[#1A1A1A] rounded-xl font-medium hover:bg-gray-200 transition-colors"
            >
              Clear Filters
            </button>
          </div>
        )}

        {/* Booking Table */}
        {!loading && filtered.length > 0 && (
          <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-100 bg-gray-50/50">
                    <th className="text-left text-xs text-gray-500 uppercase tracking-wider font-semibold px-6 py-4">
                      Booking
                    </th>
                    <th className="text-left text-xs text-gray-500 uppercase tracking-wider font-semibold px-6 py-4">
                      Lane
                    </th>
                    <th className="text-left text-xs text-gray-500 uppercase tracking-wider font-semibold px-6 py-4">
                      Carrier
                    </th>
                    <th className="text-left text-xs text-gray-500 uppercase tracking-wider font-semibold px-6 py-4">
                      Weight
                    </th>
                    <th className="text-left text-xs text-gray-500 uppercase tracking-wider font-semibold px-6 py-4">
                      Status
                    </th>
                    <th className="text-left text-xs text-gray-500 uppercase tracking-wider font-semibold px-6 py-4">
                      SLA
                    </th>
                    <th className="text-left text-xs text-gray-500 uppercase tracking-wider font-semibold px-6 py-4">
                      Created
                    </th>
                    <th className="px-6 py-4"></th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((booking) => {
                    const risk = computeSLARisk(booking);
                    const isExpanded = expandedId === booking.id;
                    const lane =
                      booking.origin && booking.destination
                        ? `${booking.origin} → ${booking.destination}`
                        : "Unknown lane";

                    return (
                      <React.Fragment key={booking.id}>
                        <tr
                          className={`border-b border-gray-50 hover:bg-gray-50/50 transition-colors cursor-pointer ${
                            isExpanded ? "bg-gray-50" : ""
                          }`}
                          onClick={() => setExpandedId(isExpanded ? null : booking.id)}
                        >
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="p-2 rounded-lg bg-gray-100">
                                <Plane size={16} className="text-gray-600" />
                              </div>
                              <div>
                                <div className="text-sm font-semibold text-[#1A1A1A]">
                                  #{booking.id.slice(0, 8)}
                                </div>
                                <div className="text-xs text-gray-500 font-mono">
                                  {booking.id.slice(0, 16)}...
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <span className="text-sm font-medium text-[#1A1A1A]">{lane}</span>
                          </td>
                          <td className="px-6 py-4">
                            <span className="text-sm text-[#1A1A1A]">{booking.airline_name || booking.airline_id}</span>
                          </td>
                          <td className="px-6 py-4">
                            <span className="text-sm text-[#1A1A1A]">{booking.amount_kg} kg</span>
                          </td>
                          <td className="px-6 py-4">
                            <span
                              className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium border ${statusColor(
                                booking.status
                              )}`}
                            >
                              {booking.status}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <span
                              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${riskColor(
                                risk
                              )}`}
                            >
                              {risk === "on-track" && <CheckCircle2 size={12} />}
                              {risk === "at-risk" && <Clock size={12} />}
                              {risk === "breached" && <AlertTriangle size={12} />}
                              {risk === "on-track" ? "On Track" : risk === "at-risk" ? "At Risk" : "Breached"}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <span className="text-sm text-gray-500">
                              {new Date(booking.created_at).toLocaleDateString()}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <button
                              aria-expanded={isExpanded}
                              className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
                            >
                              {isExpanded ? (
                                <ChevronDown size={16} className="text-gray-500" />
                              ) : (
                                <ChevronRight size={16} className="text-gray-500" />
                              )}
                            </button>
                          </td>
                        </tr>
                        {/* Expanded Timeline */}
                        <AnimatePresence>
                          {isExpanded && (
                            <tr>
                              <td colSpan={8} className="px-6 py-0 bg-gray-50/50">
                                <motion.div
                                  initial={{ height: 0, opacity: 0 }}
                                  animate={{ height: "auto", opacity: 1 }}
                                  exit={{ height: 0, opacity: 0 }}
                                  className="overflow-hidden"
                                >
                                  <div className="py-6">
                                    <ShipmentTimeline
                                      steps={mapBookingToTimeline({
                                        status: booking.status,
                                        created_at: booking.created_at,
                                      })}
                                    />
                                  </div>
                                </motion.div>
                              </td>
                            </tr>
                          )}
                        </AnimatePresence>
                      </React.Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

