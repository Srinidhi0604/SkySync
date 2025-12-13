import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { AlertTriangle, DollarSign, FileText, RefreshCw } from "lucide-react";
import { apiClient, safeCall } from "../../services/api-cinematic";

export const CarrierSettlementFinancePage: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [snapshot, setSnapshot] = useState<any | null>(null);

  const refresh = async () => {
    setLoading(true);
    setError("");
    const data = await safeCall(() => apiClient.getReconciliationSnapshot(), null, (msg) => setError(msg));
    setSnapshot(data);
    setLoading(false);
  };

  useEffect(() => {
    refresh();
  }, []);

  return (
    <div className="min-h-screen pt-24 pb-12 px-6 bg-white text-[#1A1A1A]">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-4xl md:text-5xl font-medium tracking-tight text-[#1A1A1A] mb-3">Settlement & Finance</h1>
            <p className="text-lg text-gray-500">
              Reconciliation snapshots and settlement posture. Read-only safe.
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
            <p className="text-gray-500">Loading finance snapshot...</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
                <div className="p-2 rounded-lg bg-emerald-50 inline-flex mb-3">
                  <DollarSign size={18} className="text-emerald-600" />
                </div>
                <div className="text-2xl font-bold text-[#1A1A1A]">
                  {snapshot?.confirmed_revenue != null ? `$${Number(snapshot.confirmed_revenue).toLocaleString()}` : "—"}
                </div>
                <div className="text-sm text-gray-500">Confirmed revenue</div>
              </motion.div>
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
                <div className="p-2 rounded-lg bg-blue-50 inline-flex mb-3">
                  <FileText size={18} className="text-blue-600" />
                </div>
                <div className="text-2xl font-bold text-[#1A1A1A]">{snapshot?.total_bookings ?? "—"}</div>
                <div className="text-sm text-gray-500">Total bookings</div>
              </motion.div>
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
                <div className="text-2xl font-bold text-[#1A1A1A]">{snapshot?.pending_settlements ?? "—"}</div>
                <div className="text-sm text-gray-500">Pending settlements</div>
              </motion.div>
            </div>

            <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
              <h2 className="text-lg font-bold text-[#1A1A1A] mb-2">Settlement state</h2>
              {snapshot ? (
                <div className="bg-gray-50 border border-gray-100 rounded-xl p-4 text-sm text-gray-700">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Last settlement</span>
                    <span className="font-semibold text-[#1A1A1A]">
                      {snapshot.last_settlement ? new Date(snapshot.last_settlement).toLocaleString() : "—"}
                    </span>
                  </div>
                  <div className="text-xs text-gray-400 mt-3">
                    This page is read-only unless finance workflow write APIs exist. No backend changes required.
                  </div>
                </div>
              ) : (
                <div className="bg-gray-50 border border-gray-100 rounded-xl p-10 text-center text-gray-500">
                  Finance data unavailable. This view will populate when reconciliation snapshot is available.
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};


