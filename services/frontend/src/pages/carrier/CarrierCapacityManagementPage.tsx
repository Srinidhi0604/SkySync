import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { AlertTriangle, Box, RefreshCw, TrendingUp } from "lucide-react";
import { apiClient, AvailabilityUI, BookingUI, safeCall } from "../../services/api-cinematic";

export const CarrierCapacityManagementPage: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [availability, setAvailability] = useState<AvailabilityUI[]>([]);
  const [bookings, setBookings] = useState<BookingUI[]>([]);

  const refresh = async () => {
    setLoading(true);
    setError("");
    // Read-only view: reuse existing availability + bookings to derive utilization
    const avail = await safeCall(
      () => apiClient.getAvailability({ origin: "BLR", destination: "LHR" }),
      [],
      (msg) => setError(msg)
    );
    const bks = await safeCall(() => apiClient.listBookings({ limit: 200 }), [], () => {});
    setAvailability(avail);
    setBookings(bks);
    setLoading(false);
  };

  useEffect(() => {
    refresh();
  }, []);

  const utilizationByCarrier = useMemo(() => {
    const bookedKg = bookings.reduce((s, b) => s + (b.amount_kg || 0), 0);
    const offeredKg = availability.reduce((s, a) => s + (a.available_kg || 0), 0);
    const utilization = offeredKg > 0 ? Math.min(100, Math.round((bookedKg / offeredKg) * 100)) : 0;
    return { bookedKg, offeredKg, utilization };
  }, [availability, bookings]);

  return (
    <div className="min-h-screen pt-24 pb-12 px-6 bg-white text-[#1A1A1A]">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-4xl md:text-5xl font-medium tracking-tight text-[#1A1A1A] mb-3">Capacity Management</h1>
            <p className="text-lg text-gray-500">
              Monitor offered capacity, utilization, and risk signals. (Read-only if write APIs are unavailable.)
            </p>
          </div>
          <button
            onClick={refresh}
            disabled={loading}
            className="px-4 py-2.5 bg-gray-100 text-gray-700 rounded-xl font-medium hover:bg-gray-200 transition-colors flex items-center gap-2"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>

        {error && (
          <div className="bg-amber-50 border border-amber-100 rounded-2xl p-4 flex items-center gap-3">
            <AlertTriangle size={20} className="text-amber-600" />
            <span className="text-amber-800 text-sm">{error}. Showing available data.</span>
          </div>
        )}

        {loading ? (
          <div className="bg-white border border-gray-200 rounded-2xl p-12 text-center shadow-sm">
            <div className="w-8 h-8 border-2 border-gray-200 border-t-[#1A1A1A] rounded-full animate-spin mx-auto mb-4" />
            <p className="text-gray-500">Loading capacity...</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
                <div className="flex items-center justify-between mb-3">
                  <div className="p-2 rounded-lg bg-blue-50">
                    <Box size={18} className="text-blue-600" />
                  </div>
                </div>
                <div className="text-2xl font-bold text-[#1A1A1A]">{utilizationByCarrier.offeredKg.toLocaleString()} kg</div>
                <div className="text-sm text-gray-500">Offered (sample lane)</div>
              </motion.div>
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
                <div className="flex items-center justify-between mb-3">
                  <div className="p-2 rounded-lg bg-emerald-50">
                    <TrendingUp size={18} className="text-emerald-600" />
                  </div>
                </div>
                <div className="text-2xl font-bold text-[#1A1A1A]">{utilizationByCarrier.bookedKg.toLocaleString()} kg</div>
                <div className="text-sm text-gray-500">Booked (last 200)</div>
              </motion.div>
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
                <div className="text-2xl font-bold text-[#1A1A1A]">{utilizationByCarrier.utilization}%</div>
                <div className="text-sm text-gray-500">Utilization proxy</div>
                <div className="mt-3 h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div className="h-full bg-blue-600 rounded-full" style={{ width: `${utilizationByCarrier.utilization}%` }} />
                </div>
                <div className="text-xs text-gray-400 mt-2">Derived from bookings vs availability (read-only)</div>
              </motion.div>
            </div>

            <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
              <h2 className="text-lg font-bold text-[#1A1A1A] mb-2">Published capacity (read-only)</h2>
              <p className="text-sm text-gray-500 mb-4">
                This view reuses the existing availability endpoint. If backend write APIs don’t exist, edits remain disabled.
              </p>
              {availability.length === 0 ? (
                <div className="bg-gray-50 border border-gray-100 rounded-xl p-10 text-center text-gray-500">
                  No capacity records returned for the sample lane. Try again later or configure capacity in your upstream system.
                </div>
              ) : (
                <div className="space-y-3">
                  {availability.slice(0, 10).map((a) => (
                    <div key={a.flight_id} className="flex items-center justify-between p-4 bg-gray-50 border border-gray-100 rounded-xl">
                      <div>
                        <div className="text-sm font-semibold text-[#1A1A1A]">{a.airline_name || a.airline_id} • {a.flight_number}</div>
                        <div className="text-xs text-gray-500">{a.origin} → {a.destination} • {new Date(a.departure_time).toLocaleString()}</div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-bold text-[#1A1A1A]">{a.available_kg.toLocaleString()} kg</div>
                        <div className="text-xs text-gray-500">Available</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};


