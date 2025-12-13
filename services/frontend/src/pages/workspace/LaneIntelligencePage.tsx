/**
 * Lane Intelligence Explorer
 * Lane-centric dashboards showing capacity trends, rate bands, and seasonal indicators.
 * Access: Forwarder, Carrier, Admin
 */

import React, { useEffect, useState, useMemo } from "react";
import { motion } from "framer-motion";
import {
  Search,
  TrendingUp,
  TrendingDown,
  Minus,
  Package,
  DollarSign,
  Calendar,
  AlertCircle,
  Plane,
  BarChart3,
} from "lucide-react";
import { apiClient, AvailabilityUI, safeCall } from "../../services/api-cinematic";

const popularLanes = [
  { origin: "BLR", destination: "LHR" },
  { origin: "DEL", destination: "FRA" },
  { origin: "SIN", destination: "JFK" },
  { origin: "HKG", destination: "LAX" },
  { origin: "BOM", destination: "AMS" },
];

type LaneStats = {
  avgRate: number;
  minRate: number;
  maxRate: number;
  totalCapacity: number;
  flightCount: number;
  volatility: "low" | "medium" | "high";
  trend: "up" | "down" | "stable";
  carriers: { id: string; name: string; capacity: number; rate: number }[];
};

function computeLaneStats(flights: AvailabilityUI[]): LaneStats | null {
  if (flights.length === 0) return null;

  const rates = flights.map((f) => f.price_usd / Math.max(f.available_kg, 1));
  const avgRate = rates.reduce((a, b) => a + b, 0) / rates.length;
  const minRate = Math.min(...rates);
  const maxRate = Math.max(...rates);
  const totalCapacity = flights.reduce((sum, f) => sum + f.available_kg, 0);

  // Volatility based on rate spread
  const spread = maxRate - minRate;
  const volatility = spread / avgRate > 0.3 ? "high" : spread / avgRate > 0.15 ? "medium" : "low";

  // Trend: simple heuristic based on departure time ordering
  const sorted = [...flights].sort(
    (a, b) => new Date(a.departure_time).getTime() - new Date(b.departure_time).getTime()
  );
  const firstHalf = sorted.slice(0, Math.ceil(sorted.length / 2));
  const secondHalf = sorted.slice(Math.ceil(sorted.length / 2));
  const firstAvg = firstHalf.reduce((s, f) => s + f.price_usd, 0) / firstHalf.length;
  const secondAvg = secondHalf.length > 0 ? secondHalf.reduce((s, f) => s + f.price_usd, 0) / secondHalf.length : firstAvg;
  const trend = secondAvg > firstAvg * 1.05 ? "up" : secondAvg < firstAvg * 0.95 ? "down" : "stable";

  // Carriers aggregation
  const carrierMap = new Map<string, { name: string; capacity: number; totalRate: number; count: number }>();
  flights.forEach((f) => {
    const existing = carrierMap.get(f.airline_id) || { name: f.airline_name, capacity: 0, totalRate: 0, count: 0 };
    existing.capacity += f.available_kg;
    existing.totalRate += f.price_usd;
    existing.count += 1;
    carrierMap.set(f.airline_id, existing);
  });
  const carriers = Array.from(carrierMap.entries())
    .map(([id, data]) => ({
      id,
      name: data.name,
      capacity: data.capacity,
      rate: Math.round(data.totalRate / data.count),
    }))
    .sort((a, b) => b.capacity - a.capacity);

  return {
    avgRate: Math.round(avgRate * 100) / 100,
    minRate: Math.round(minRate * 100) / 100,
    maxRate: Math.round(maxRate * 100) / 100,
    totalCapacity,
    flightCount: flights.length,
    volatility,
    trend,
    carriers,
  };
}

export const LaneIntelligencePage: React.FC = () => {
  const [origin, setOrigin] = useState("BLR");
  const [destination, setDestination] = useState("LHR");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [flights, setFlights] = useState<AvailabilityUI[]>([]);
  const [searched, setSearched] = useState(false);

  const stats = useMemo(() => computeLaneStats(flights), [flights]);

  const search = async (o?: string, d?: string) => {
    const searchOrigin = o || origin;
    const searchDest = d || destination;
    if (!searchOrigin || !searchDest) return;

    setLoading(true);
    setError("");
    setSearched(true);

    const data = await safeCall(
      () => apiClient.getAvailability({ origin: searchOrigin, destination: searchDest }),
      [],
      (msg) => setError(msg)
    );
    setFlights(data);
    setLoading(false);
  };

  const selectLane = (lane: { origin: string; destination: string }) => {
    setOrigin(lane.origin);
    setDestination(lane.destination);
    search(lane.origin, lane.destination);
  };

  const TrendIcon = stats?.trend === "up" ? TrendingUp : stats?.trend === "down" ? TrendingDown : Minus;
  const trendColor =
    stats?.trend === "up" ? "text-red-600" : stats?.trend === "down" ? "text-emerald-600" : "text-gray-500";

  return (
    <div className="min-h-screen pt-24 pb-12 px-6 bg-white text-[#1A1A1A]">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl md:text-5xl font-medium tracking-tight text-[#1A1A1A] mb-3">
            Lane Intelligence
          </h1>
          <p className="text-lg text-gray-500">
            Explore capacity trends, rate bands, and carrier rankings for specific lanes.
          </p>
        </div>

        {/* Lane Selector */}
        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm mb-6">
          <div className="flex flex-wrap items-end gap-4">
            <div className="flex-1 min-w-[120px]">
              <label className="text-xs text-gray-500 uppercase tracking-wider block mb-2 font-semibold">
                Origin
              </label>
              <input
                type="text"
                value={origin}
                onChange={(e) => setOrigin(e.target.value.toUpperCase())}
                placeholder="BLR"
                maxLength={3}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm text-[#1A1A1A] focus:outline-none focus:border-[#1A1A1A] focus:ring-1 focus:ring-[#1A1A1A] transition-colors"
              />
            </div>
            <div className="flex-1 min-w-[120px]">
              <label className="text-xs text-gray-500 uppercase tracking-wider block mb-2 font-semibold">
                Destination
              </label>
              <input
                type="text"
                value={destination}
                onChange={(e) => setDestination(e.target.value.toUpperCase())}
                placeholder="LHR"
                maxLength={3}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm text-[#1A1A1A] focus:outline-none focus:border-[#1A1A1A] focus:ring-1 focus:ring-[#1A1A1A] transition-colors"
              />
            </div>
            <button
              onClick={() => search()}
              disabled={loading || !origin || !destination}
              className="px-6 py-3 bg-[#1A1A1A] text-white rounded-xl font-medium hover:bg-black disabled:opacity-50 transition-colors flex items-center gap-2"
            >
              <Search size={18} />
              {loading ? "Searching..." : "Analyze Lane"}
            </button>
          </div>

          {/* Popular Lanes */}
          <div className="mt-4 pt-4 border-t border-gray-100">
            <div className="text-xs text-gray-500 uppercase tracking-wider font-semibold mb-2">
              Popular Lanes
            </div>
            <div className="flex flex-wrap gap-2">
              {popularLanes.map((lane) => (
                <button
                  key={`${lane.origin}-${lane.destination}`}
                  onClick={() => selectLane(lane)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                    origin === lane.origin && destination === lane.destination
                      ? "bg-[#1A1A1A] text-white border-[#1A1A1A]"
                      : "bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100"
                  }`}
                >
                  {lane.origin} → {lane.destination}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="bg-amber-50 border border-amber-100 rounded-2xl p-4 mb-6 flex items-center gap-3">
            <AlertCircle size={20} className="text-amber-600" />
            <span className="text-amber-800 text-sm">{error}. Showing available data.</span>
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="bg-white border border-gray-200 rounded-2xl p-12 text-center shadow-sm">
            <div className="w-8 h-8 border-2 border-gray-200 border-t-[#1A1A1A] rounded-full animate-spin mx-auto mb-4" />
            <p className="text-gray-500">Analyzing lane data...</p>
          </div>
        )}

        {/* No Data State */}
        {!loading && searched && flights.length === 0 && (
          <div className="bg-white border border-gray-200 rounded-2xl p-12 text-center shadow-sm">
            <BarChart3 size={48} className="text-gray-300 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-[#1A1A1A] mb-2">No capacity data for this lane</h2>
            <p className="text-gray-500 mb-4">
              Try a different origin/destination or check back later.
            </p>
            <p className="text-sm text-gray-400">
              Tip: Try dates ±3 days or one of the popular lanes above.
            </p>
          </div>
        )}

        {/* Results */}
        {!loading && stats && (
          <div className="space-y-6">
            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="p-2 rounded-lg bg-blue-50">
                    <DollarSign size={18} className="text-blue-600" />
                  </div>
                  <div className={`flex items-center gap-1 text-xs font-medium ${trendColor}`}>
                    <TrendIcon size={14} />
                    {stats.trend === "up" ? "Rising" : stats.trend === "down" ? "Falling" : "Stable"}
                  </div>
                </div>
                <div className="text-2xl font-bold text-[#1A1A1A]">${stats.avgRate.toFixed(2)}/kg</div>
                <div className="text-sm text-gray-500">Average Rate</div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 }}
                className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="p-2 rounded-lg bg-emerald-50">
                    <Package size={18} className="text-emerald-600" />
                  </div>
                </div>
                <div className="text-2xl font-bold text-[#1A1A1A]">
                  {(stats.totalCapacity / 1000).toFixed(1)}t
                </div>
                <div className="text-sm text-gray-500">Total Capacity</div>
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
                <div className="text-2xl font-bold text-[#1A1A1A]">{stats.flightCount}</div>
                <div className="text-sm text-gray-500">Available Flights</div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 }}
                className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="p-2 rounded-lg bg-amber-50">
                    <BarChart3 size={18} className="text-amber-600" />
                  </div>
                  <span
                    className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                      stats.volatility === "low"
                        ? "bg-emerald-50 text-emerald-700"
                        : stats.volatility === "medium"
                        ? "bg-amber-50 text-amber-700"
                        : "bg-red-50 text-red-700"
                    }`}
                  >
                    {stats.volatility}
                  </span>
                </div>
                <div className="text-2xl font-bold text-[#1A1A1A]">
                  ${stats.minRate.toFixed(2)} – ${stats.maxRate.toFixed(2)}
                </div>
                <div className="text-sm text-gray-500">Rate Band (per kg)</div>
              </motion.div>
            </div>

            {/* Rate Band Visualization */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm"
            >
              <h3 className="text-lg font-bold text-[#1A1A1A] mb-4">Rate Distribution</h3>
              <div className="relative h-8 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="absolute inset-y-0 left-0 bg-gradient-to-r from-emerald-400 via-amber-400 to-red-400 rounded-full"
                  style={{ width: "100%" }}
                />
                <div
                  className="absolute inset-y-0 bg-[#1A1A1A] w-1 rounded-full"
                  style={{
                    left: `${((stats.avgRate - stats.minRate) / (stats.maxRate - stats.minRate || 1)) * 100}%`,
                  }}
                  title={`Avg: $${stats.avgRate.toFixed(2)}/kg`}
                />
              </div>
              <div className="flex justify-between mt-2 text-xs text-gray-500">
                <span>Min: ${stats.minRate.toFixed(2)}/kg</span>
                <span className="font-semibold text-[#1A1A1A]">Avg: ${stats.avgRate.toFixed(2)}/kg</span>
                <span>Max: ${stats.maxRate.toFixed(2)}/kg</span>
              </div>
              <p className="text-xs text-gray-400 mt-3">
                Rate band shows pricing spread across available flights. The marker indicates the average rate.
              </p>
            </motion.div>

            {/* Carrier Rankings */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 }}
              className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm"
            >
              <h3 className="text-lg font-bold text-[#1A1A1A] mb-4">Carrier Rankings</h3>
              {stats.carriers.length === 0 ? (
                <p className="text-gray-500 text-sm">No carrier data available.</p>
              ) : (
                <div className="space-y-3">
                  {stats.carriers.map((carrier, idx) => (
                    <div
                      key={carrier.id}
                      className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-100"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-8 h-8 rounded-lg bg-white border border-gray-200 flex items-center justify-center text-sm font-bold text-gray-600">
                          {idx + 1}
                        </div>
                        <div>
                          <div className="text-sm font-semibold text-[#1A1A1A]">{carrier.name}</div>
                          <div className="text-xs text-gray-500">{carrier.id}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-6 text-sm">
                        <div className="text-right">
                          <div className="font-semibold text-[#1A1A1A]">{carrier.capacity.toLocaleString()} kg</div>
                          <div className="text-xs text-gray-500">Capacity</div>
                        </div>
                        <div className="text-right">
                          <div className="font-semibold text-[#1A1A1A]">${carrier.rate.toLocaleString()}</div>
                          <div className="text-xs text-gray-500">Avg Quote</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          </div>
        )}

        {/* Initial State (before search) */}
        {!loading && !searched && (
          <div className="bg-white border border-gray-200 rounded-2xl p-12 text-center shadow-sm">
            <BarChart3 size={48} className="text-gray-300 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-[#1A1A1A] mb-2">Select a lane to analyze</h2>
            <p className="text-gray-500">
              Enter origin and destination above, or pick a popular lane to see capacity trends and rate bands.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

