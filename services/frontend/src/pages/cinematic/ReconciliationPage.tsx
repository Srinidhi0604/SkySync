/**
 * Dark Cinematic Reconciliation Page
 */

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { FileText, Shield, RefreshCw, CheckCircle2 } from "lucide-react";
import { apiClient, UserUI, safeCall } from "../../services/api-cinematic";

export const ReconciliationPage: React.FC = () => {
  const [user, setUser] = useState<UserUI | null>(null);
  const [hasAccess, setHasAccess] = useState(false);
  const [snapshot, setSnapshot] = useState<any>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const me = await safeCall(() => apiClient.getMe(), null);
        setUser(me);
        if (me && me.role === "platform_admin") {
          setHasAccess(true);
          const data = await safeCall(() => apiClient.getReconciliationSnapshot(), null);
          setSnapshot(data);
        }
      } catch (err) {
        console.error("Failed to load:", err);
      }
    };
    load();
  }, []);

  if (!hasAccess) {
    return (
      <div className="min-h-screen bg-[#0A0A0A] text-white p-8 flex items-center justify-center">
        <div className="text-center">
          <Shield size={64} className="text-[#6B7280] mx-auto mb-4" />
          <h2 className="text-2xl font-medium text-white mb-2">Access Denied</h2>
          <p className="text-[#B9C2C9]">Platform admin access required.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white p-8">
      <div className="max-w-7xl mx-auto">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-12">
          <h1 className="text-[clamp(3rem,8vw,6rem)] font-light tracking-tight text-white mb-4 leading-[1.1]">
            Financial
            <br />
            <span className="text-[#3BA4FF]">Reconciliation</span>
          </h1>
          <p className="text-lg text-[#B9C2C9] max-w-2xl">Review and reconcile financial transactions</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-[rgba(255,255,255,0.03)] border border-[rgba(255,255,255,0.08)] rounded-xl p-8"
        >
          <div className="flex items-center gap-4 mb-6">
            <FileText size={24} className="text-[#3BA4FF]" />
            <h2 className="text-xl font-medium text-white">Reconciliation Snapshot</h2>
          </div>
          {snapshot ? (
            <div className="text-[#B9C2C9]">
              <pre className="text-sm">{JSON.stringify(snapshot, null, 2)}</pre>
            </div>
          ) : (
            <div className="text-[#6B7280]">No reconciliation data available</div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

