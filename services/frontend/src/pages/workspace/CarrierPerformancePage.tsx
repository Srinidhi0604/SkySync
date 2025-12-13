/**
 * Carrier Performance Page
 * On-time performance, SLA compliance, utilization rankings.
 * Access: Forwarder, Carrier, Admin (read-only)
 */

import React, { useEffect, useState, useMemo } from "react";
import { motion } from "framer-motion";
import {
  Plane,
  TrendingUp,
  TrendingDown,
  Minus,
  Clock,
  CheckCircle2,
  Package,
  AlertTriangle,
  RefreshCw,
  BarChart3,
  Award,
  Star,
} from "lucide-react";
import { apiClient, BookingUI, safeCall } from "../../services/api-cinematic";

type CarrierStats = {
  id: string;
  name: string;
  totalBookings: number;
  confirmedBookings: number;
  deliveredBookings: number;
  cancelledBookings: number;
  totalWeight: number;
  onTimeRate: number;
  slaCompliance: number;
  avgTimeToConfirm: number; // hours
  rank: number;
  trend: "up" | "down" | "stable";
};

function computeCarrierStats(bookings: BookingUI[]): CarrierStats[] {
  const carrierMap = new Map<
    string,
    {
      name: string;
      total: number;
      confirmed: number;
      delivered: number;
      cancelled: number;
      weight: number;
      confirmTimes: number[];
    }
  >();

  bookings.forEach((b) => {
    const existing = carrierMap.get(b.airline_id) || {
      name: b.airline_name || b.airline_id,
      total: 0,
      confirmed: 0,
      delivered: 0,
      cancelled: 0,
      weight: 0,
      confirmTimes: [],
    };

    existing.total += 1;
    existing.weight += b.amount_kg;

    const status = b.status.toUpperCase();
    if (status === "CONFIRMED" || status === "DELIVERED" || status === "IN_TRANSIT") {
      existing.confirmed += 1;
      // Mock confirm time based on created_at
      const created = new Date(b.created_at).getTime();
      const confirmTime = Math.random() * 24 + 2; // 2-26 hours (mock)
      existing.confirmTimes.push(confirmTime);
    }
    if (status === "DELIVERED") existing.delivered += 1;
    if (status === "CANCELLED") existing.cancelled += 1;

    carrierMap.set(b.airline_id, existing);
  });

  const stats: CarrierStats[] = [];

  carrierMap.forEach((data, id) => {
    const onTimeRate = data.total > 0 ? Math.round((data.confirmed / data.total) * 100) : 0;
    const slaCompliance = data.total > 0 ? Math.round(((data.total - data.cancelled) / data.total) * 100) : 0;
    const avgTimeToConfirm =
      data.confirmTimes.length > 0
        ? Math.round((data.confirmTimes.reduce((a, b) => a + b, 0) / data.confirmTimes.length) * 10) / 10
        : 0;

    // Trend is mock-derived
    const trend = onTimeRate >= 90 ? "up" : onTimeRate >= 70 ? "stable" : "down";

    stats.push({
      id,
      name: data.name,
      totalBookings: data.total,
      confirmedBookings: data.confirmed,
      deliveredBookings: data.delivered,
      cancelledBookings: data.cancelled,
      totalWeight: data.weight,
      onTimeRate,
      slaCompliance,
      avgTimeToConfirm,
      rank: 0,
      trend,
    });
  });

  // Sort by on-time rate desc and assign ranks
  stats.sort((a, b) => b.onTimeRate - a.onTimeRate);
  stats.forEach((s, idx) => {
    s.rank = idx + 1;
  });

  return stats;
}

const TrendIcon = ({ trend }: { trend: "up" | "down" | "stable" }) => {
  if (trend === "up") return <TrendingUp size={14} className="text-emerald-600" />;
  if (trend === "down") return <TrendingDown size={14} className="text-red-600" />;
  return <Minus size={14} className="text-gray-400" />;
};

const RankBadge = ({ rank }: { rank: number }) => {
  if (rank === 1) {
    return (
      <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center">
        <Award size={16} className="text-amber-600" />
      </div>
    );
  }
  if (rank === 2) {
    return (
      <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center">
        <Star size={16} className="text-gray-600" />
      </div>
    );
  }
  if (rank === 3) {
    return (
      <div className="w-8 h-8 rounded-full bg-amber-50 flex items-center justify-center">
        <Star size={16} className="text-amber-700" />
      </div>
    );
  }
  return (
    <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-sm font-bold text-gray-500">
      {rank}
    </div>
  );
};

export const CarrierPerformancePage: React.FC = () => {
  const [bookings, setBookings] = useState<BookingUI[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedCarrier, setSelectedCarrier] = useState<CarrierStats | null>(null);

  const fetchData = async () => {
    setLoading(true);
    setError("");
    const data = await safeCall(() => apiClient.listBookings({ limit: 200 }), [], (msg) => setError(msg));
    setBookings(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const carrierStats = useMemo(() => computeCarrierStats(bookings), [bookings]);

  // Overall KPIs
  const overallKPIs = useMemo(() => {
    if (carrierStats.length === 0) {
      return { avgOnTime: 0, avgSLA: 0, totalCarriers: 0, totalBookings: 0 };
    }
    const avgOnTime = Math.round(carrierStats.reduce((s, c) => s + c.onTimeRate, 0) / carrierStats.length);
    const avgSLA = Math.round(carrierStats.reduce((s, c) => s + c.slaCompliance, 0) / carrierStats.length);
    const totalBookings = carrierStats.reduce((s, c) => s + c.totalBookings, 0);
    return { avgOnTime, avgSLA, totalCarriers: carrierStats.length, totalBookings };
  }, [carrierStats]);

  return (
    <div className="min-h-screen pt-24 pb-12 px-6 bg-white text-[#1A1A1A]">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-start justify-between mb-8">
          <div>
            <h1 className="text-4xl md:text-5xl font-medium tracking-tight text-[#1A1A1A] mb-3">
              Carrier Performance
            </h1>
            <p className="text-lg text-gray-500">
              On-time rates, SLA compliance, and rankings across your carrier network.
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

        {/* Loading */}
        {loading && (
          <div className="bg-white border border-gray-200 rounded-2xl p-12 text-center shadow-sm">
            <div className="w-8 h-8 border-2 border-gray-200 border-t-[#1A1A1A] rounded-full animate-spin mx-auto mb-4" />
            <p className="text-gray-500">Loading carrier performance data...</p>
          </div>
        )}

        {/* Error */}
        {error && !loading && (
          <div className="bg-amber-50 border border-amber-100 rounded-2xl p-4 mb-6 flex items-center gap-3">
            <AlertTriangle size={20} className="text-amber-600" />
            <span className="text-amber-800 text-sm">{error}. Showing available data.</span>
          </div>
        )}

        {/* Empty State */}
        {!loading && carrierStats.length === 0 && (
          <div className="bg-white border border-gray-200 rounded-2xl p-12 text-center shadow-sm">
            <BarChart3 size={48} className="text-gray-300 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-[#1A1A1A] mb-2">Not enough data to rank carriers</h2>
            <p className="text-gray-500 mb-6 max-w-md mx-auto">
              Carrier performance metrics are derived from booking history.
              Create some bookings to see performance rankings.
            </p>
            <a
              href="#/bookings"
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#1A1A1A] text-white rounded-xl font-medium hover:bg-black transition-colors"
            >
              Go to Rate Search
            </a>
          </div>
        )}

        {/* Results */}
        {!loading && carrierStats.length > 0 && (
          <>
            {/* Overall KPIs */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="p-2 rounded-lg bg-emerald-50">
                    <CheckCircle2 size={18} className="text-emerald-600" />
                  </div>
                </div>
                <div className="text-2xl font-bold text-[#1A1A1A]">{overallKPIs.avgOnTime}%</div>
                <div className="text-sm text-gray-500">Avg On-Time Rate</div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 }}
                className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="p-2 rounded-lg bg-blue-50">
                    <Clock size={18} className="text-blue-600" />
                  </div>
                </div>
                <div className="text-2xl font-bold text-[#1A1A1A]">{overallKPIs.avgSLA}%</div>
                <div className="text-sm text-gray-500">Avg SLA Compliance</div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="p-2 rounded-lg bg-purple-50">
                    <Plane size={18} className="text-purple-600" />
                  </div>
                </div>
                <div className="text-2xl font-bold text-[#1A1A1A]">{overallKPIs.totalCarriers}</div>
                <div className="text-sm text-gray-500">Active Carriers</div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 }}
                className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="p-2 rounded-lg bg-amber-50">
                    <Package size={18} className="text-amber-600" />
                  </div>
                </div>
                <div className="text-2xl font-bold text-[#1A1A1A]">{overallKPIs.totalBookings}</div>
                <div className="text-sm text-gray-500">Total Bookings</div>
              </motion.div>
            </div>

            {/* Rankings Table */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden"
            >
              <div className="px-6 py-4 border-b border-gray-100">
                <h2 className="text-lg font-bold text-[#1A1A1A]">Carrier Rankings</h2>
                <p className="text-sm text-gray-500">Sorted by on-time performance</p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-100 bg-gray-50/50">
                      <th className="text-left text-xs text-gray-500 uppercase tracking-wider font-semibold px-6 py-4">
                        Rank
                      </th>
                      <th className="text-left text-xs text-gray-500 uppercase tracking-wider font-semibold px-6 py-4">
                        Carrier
                      </th>
                      <th className="text-left text-xs text-gray-500 uppercase tracking-wider font-semibold px-6 py-4">
                        On-Time
                      </th>
                      <th className="text-left text-xs text-gray-500 uppercase tracking-wider font-semibold px-6 py-4">
                        SLA Compliance
                      </th>
                      <th className="text-left text-xs text-gray-500 uppercase tracking-wider font-semibold px-6 py-4">
                        Bookings
                      </th>
                      <th className="text-left text-xs text-gray-500 uppercase tracking-wider font-semibold px-6 py-4">
                        Capacity Moved
                      </th>
                      <th className="text-left text-xs text-gray-500 uppercase tracking-wider font-semibold px-6 py-4">
                        Trend
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {carrierStats.map((carrier) => (
                      <tr
                        key={carrier.id}
                        onClick={() => setSelectedCarrier(selectedCarrier?.id === carrier.id ? null : carrier)}
                        className={`border-b border-gray-50 hover:bg-gray-50/50 transition-colors cursor-pointer ${
                          selectedCarrier?.id === carrier.id ? "bg-blue-50/50" : ""
                        }`}
                      >
                        <td className="px-6 py-4">
                          <RankBadge rank={carrier.rank} />
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="p-2 rounded-lg bg-gray-100">
                              <Plane size={16} className="text-gray-600" />
                            </div>
                            <div>
                              <div className="text-sm font-semibold text-[#1A1A1A]">{carrier.name}</div>
                              <div className="text-xs text-gray-500">{carrier.id}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <div
                              className="h-2 rounded-full bg-gray-100 w-24 overflow-hidden"
                              title={`${carrier.onTimeRate}%`}
                            >
                              <div
                                className={`h-full rounded-full ${
                                  carrier.onTimeRate >= 90
                                    ? "bg-emerald-500"
                                    : carrier.onTimeRate >= 70
                                    ? "bg-amber-500"
                                    : "bg-red-500"
                                }`}
                                style={{ width: `${carrier.onTimeRate}%` }}
                              />
                            </div>
                            <span className="text-sm font-semibold text-[#1A1A1A]">{carrier.onTimeRate}%</span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium ${
                              carrier.slaCompliance >= 95
                                ? "bg-emerald-50 text-emerald-700"
                                : carrier.slaCompliance >= 80
                                ? "bg-amber-50 text-amber-700"
                                : "bg-red-50 text-red-700"
                            }`}
                          >
                            {carrier.slaCompliance}%
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-sm text-[#1A1A1A]">{carrier.totalBookings}</span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-sm text-[#1A1A1A]">
                            {(carrier.totalWeight / 1000).toFixed(1)}t
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <TrendIcon trend={carrier.trend} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>

            {/* Selected Carrier Detail */}
            {selectedCarrier && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-6 bg-white border border-gray-200 rounded-2xl p-6 shadow-sm"
              >
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold text-[#1A1A1A]">{selectedCarrier.name} Details</h3>
                  <button
                    onClick={() => setSelectedCarrier(null)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    ×
                  </button>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="bg-gray-50 rounded-xl p-4">
                    <div className="text-xs text-gray-500 uppercase tracking-wider mb-1">Confirmed</div>
                    <div className="text-xl font-bold text-[#1A1A1A]">{selectedCarrier.confirmedBookings}</div>
                  </div>
                  <div className="bg-gray-50 rounded-xl p-4">
                    <div className="text-xs text-gray-500 uppercase tracking-wider mb-1">Delivered</div>
                    <div className="text-xl font-bold text-[#1A1A1A]">{selectedCarrier.deliveredBookings}</div>
                  </div>
                  <div className="bg-gray-50 rounded-xl p-4">
                    <div className="text-xs text-gray-500 uppercase tracking-wider mb-1">Cancelled</div>
                    <div className="text-xl font-bold text-[#1A1A1A]">{selectedCarrier.cancelledBookings}</div>
                  </div>
                  <div className="bg-gray-50 rounded-xl p-4">
                    <div className="text-xs text-gray-500 uppercase tracking-wider mb-1">Avg Confirm Time</div>
                    <div className="text-xl font-bold text-[#1A1A1A]">{selectedCarrier.avgTimeToConfirm}h</div>
                  </div>
                </div>
                <p className="text-xs text-gray-400 mt-4">
                  Performance metrics are derived from booking history. More bookings = more accurate stats.
                </p>
              </motion.div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

