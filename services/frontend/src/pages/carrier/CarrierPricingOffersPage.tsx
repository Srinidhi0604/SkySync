import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { AlertTriangle, DollarSign, RefreshCw, TrendingUp } from "lucide-react";
import { apiClient, AvailabilityUI, safeCall } from "../../services/api-cinematic";

export const CarrierPricingOffersPage: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [availability, setAvailability] = useState<AvailabilityUI[]>([]);

  const refresh = async () => {
    setLoading(true);
    setError("");
    const data = await safeCall(
      () => apiClient.getAvailability({ origin: "BLR", destination: "LHR" }),
      [],
      (msg) => setError(msg)
    );
    setAvailability(data);
    setLoading(false);
  };

  useEffect(() => {
    refresh();
  }, []);

  const stats = useMemo(() => {
    if (availability.length === 0) return null;
    const perKg = availability.map((a) => a.price_usd / Math.max(a.available_kg, 1));
    const avg = perKg.reduce((s, x) => s + x, 0) / perKg.length;
    const min = Math.min(...perKg);
    const max = Math.max(...perKg);
    return { avg, min, max };
  }, [availability]);

  return (
    <div className="min-h-screen pt-24 pb-12 px-6 bg-white text-[#1A1A1A]">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-4xl md:text-5xl font-medium tracking-tight text-[#1A1A1A] mb-3">Pricing & Offers</h1>
            <p className="text-lg text-gray-500">
              Yield controls and offer visibility (read-only if backend write APIs are unavailable).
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
            <p className="text-gray-500">Loading pricing signals...</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
                <div className="flex items-center justify-between mb-3">
                  <div className="p-2 rounded-lg bg-blue-50">
                    <DollarSign size={18} className="text-blue-600" />
                  </div>
                </div>
                <div className="text-2xl font-bold text-[#1A1A1A]">{stats ? `$${stats.avg.toFixed(2)}/kg` : "—"}</div>
                <div className="text-sm text-gray-500">Avg rate (proxy)</div>
              </motion.div>
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
                <div className="text-2xl font-bold text-[#1A1A1A]">{stats ? `$${stats.min.toFixed(2)}` : "—"}</div>
                <div className="text-sm text-gray-500">Min $/kg</div>
              </motion.div>
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
                <div className="flex items-center justify-between mb-2">
                  <div className="p-2 rounded-lg bg-emerald-50">
                    <TrendingUp size={18} className="text-emerald-600" />
                  </div>
                </div>
                <div className="text-2xl font-bold text-[#1A1A1A]">{stats ? `$${stats.max.toFixed(2)}` : "—"}</div>
                <div className="text-sm text-gray-500">Max $/kg</div>
              </motion.div>
            </div>

            <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
              <h2 className="text-lg font-bold text-[#1A1A1A] mb-2">Offers (read-only)</h2>
              <p className="text-sm text-gray-500 mb-4">
                Offers are displayed from existing availability pricing signals. Editing requires backend write APIs.
              </p>

              {availability.length === 0 ? (
                <div className="bg-gray-50 border border-gray-100 rounded-xl p-10 text-center text-gray-500">
                  No pricing signals returned yet. Publish capacity to generate offer visibility.
                </div>
              ) : (
                <div className="space-y-3">
                  {availability.slice(0, 10).map((a) => (
                    <div key={a.flight_id} className="flex items-center justify-between p-4 bg-gray-50 border border-gray-100 rounded-xl">
                      <div>
                        <div className="text-sm font-semibold text-[#1A1A1A]">{a.origin} → {a.destination}</div>
                        <div className="text-xs text-gray-500">{a.airline_name || a.airline_id} • {a.flight_number}</div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-bold text-[#1A1A1A]">${a.price_usd.toLocaleString()}</div>
                        <div className="text-xs text-gray-500">Quote (total)</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-6 bg-amber-50 border border-amber-100 rounded-xl p-4 text-amber-800 text-sm">
                Editing offers is disabled in this environment unless a backend write API exists. This page remains fully safe/read-only.
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};


