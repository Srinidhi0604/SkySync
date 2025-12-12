/**
 * Dark Cinematic Airline Admin Portal
 */

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Shield, Plane, Package, TrendingUp, Settings } from "lucide-react";
import { apiClient, UserUI, safeCall } from "../../services/api-cinematic";

export const AirlineAdminPage: React.FC = () => {
  const [user, setUser] = useState<UserUI | null>(null);
  const [hasAccess, setHasAccess] = useState(false);

  useEffect(() => {
    const checkAccess = async () => {
      try {
        const me = await safeCall(() => apiClient.getMe(), null);
        setUser(me);
        if (me && (me.role === "airline_admin" || me.role === "platform_admin")) {
          setHasAccess(true);
        }
      } catch (err) {
        console.error("Access check failed:", err);
      }
    };
    checkAccess();
  }, []);

  if (!hasAccess) {
    return (
      <div className="min-h-screen bg-[#0A0A0A] text-white p-8 flex items-center justify-center">
        <div className="text-center">
          <Shield size={64} className="text-[#6B7280] mx-auto mb-4" />
          <h2 className="text-2xl font-medium text-white mb-2">Access Denied</h2>
          <p className="text-[#B9C2C9]">You don't have permission to access this page.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white p-8">
      <div className="max-w-7xl mx-auto">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-12">
          <h1 className="text-[clamp(3rem,8vw,6rem)] font-light tracking-tight text-white mb-4 leading-[1.1]">
            Airline
            <br />
            <span className="text-[#3BA4FF]">Administration</span>
          </h1>
          <p className="text-lg text-[#B9C2C9] max-w-2xl">Manage capacity, bookings, and analytics</p>
        </motion.div>

        {/* Admin Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { icon: Plane, label: "Capacity Management", value: "24 Flights" },
            { icon: Package, label: "Active Bookings", value: "156" },
            { icon: TrendingUp, label: "Revenue", value: "$2.4M" },
            { icon: Settings, label: "Settings", value: "Configure" },
          ].map((item, idx) => (
            <motion.div
              key={item.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="bg-[rgba(255,255,255,0.03)] border border-[rgba(255,255,255,0.08)] rounded-xl p-6 hover:bg-[rgba(255,255,255,0.05)] transition-all cursor-pointer"
            >
              <div className="text-[#3BA4FF] mb-4">
                <item.icon size={24} strokeWidth={1.5} />
              </div>
              <div className="text-2xl font-bold text-white mb-1">{item.value}</div>
              <div className="text-sm text-[#B9C2C9]">{item.label}</div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};

