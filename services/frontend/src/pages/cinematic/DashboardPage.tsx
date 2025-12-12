/**
 * Dark Cinematic Dashboard Page
 * 
 * Design:
 * - Black background (#0A0A0A) with subtle gradients
 * - Large white editorial typography
 * - Grayscale aviation imagery with vignette
 * - Thin-line icons with neon blue accent (#3BA4FF)
 * - Glass-morphism cards with subtle glow
 */

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { LayoutGrid, TrendingUp, Package, Plane, Activity, AlertCircle, CheckCircle2 } from "lucide-react";
import { apiClient, safeCall, AvailabilityUI, BookingUI, UserUI } from "../../services/api-cinematic";

export const DashboardPage: React.FC = () => {
  const [stats, setStats] = useState({
    activeShipments: 0,
    totalBookings: 0,
    revenue: 0,
    onTimeRate: 0,
  });
  const [recentBookings, setRecentBookings] = useState<BookingUI[]>([]);
  const [user, setUser] = useState<UserUI | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [bookings, me] = await Promise.all([
          safeCall(() => apiClient.listBookings({ limit: 5 }), []),
          safeCall(() => apiClient.getMe(), null),
        ]);
        setRecentBookings(bookings);
        setUser(me);
        setStats({
          activeShipments: bookings.filter((b) => b.status === "IN_TRANSIT" || b.status === "CONFIRMED").length,
          totalBookings: bookings.length,
          revenue: bookings.reduce((sum, b) => sum + (b.amount_kg * 2.5), 0), // Mock pricing
          onTimeRate: 98.2, // Mock
        });
      } catch (err) {
        console.error("Dashboard load error:", err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const StatCard = ({ icon, label, value, trend }: { icon: React.ReactNode; label: string; value: string | number; trend?: string }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-[rgba(255,255,255,0.03)] border border-[rgba(255,255,255,0.08)] rounded-xl p-6 backdrop-blur-sm hover:bg-[rgba(255,255,255,0.05)] transition-all"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="text-[#3BA4FF]">{icon}</div>
        {trend && <span className="text-xs text-[#10B981] font-medium">{trend}</span>}
      </div>
      <div className="text-3xl font-bold text-white mb-1">{value}</div>
      <div className="text-sm text-[#B9C2C9]">{label}</div>
    </motion.div>
  );

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white p-8">
      <div className="max-w-7xl mx-auto">
        {/* Hero Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12"
        >
          <h1 className="text-[clamp(3rem,8vw,6rem)] font-light tracking-tight text-white mb-4 leading-[1.1]">
            Global Logistics
            <br />
            <span className="text-[#3BA4FF]">Command Center</span>
          </h1>
          <p className="text-lg text-[#B9C2C9] max-w-2xl">
            Real-time visibility across your supply chain operations
          </p>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          <StatCard
            icon={<Package size={24} strokeWidth={1.5} />}
            label="Active Shipments"
            value={stats.activeShipments}
            trend="+12%"
          />
          <StatCard
            icon={<Plane size={24} strokeWidth={1.5} />}
            label="Total Bookings"
            value={stats.totalBookings}
          />
          <StatCard
            icon={<TrendingUp size={24} strokeWidth={1.5} />}
            label="Revenue (USD)"
            value={`$${(stats.revenue / 1000).toFixed(1)}k`}
            trend="+8.2%"
          />
          <StatCard
            icon={<Activity size={24} strokeWidth={1.5} />}
            label="On-Time Rate"
            value={`${stats.onTimeRate}%`}
            trend="+2.1%"
          />
        </div>

        {/* Recent Activity */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-[rgba(255,255,255,0.03)] border border-[rgba(255,255,255,0.08)] rounded-xl p-8"
        >
          <h2 className="text-2xl font-medium text-white mb-6">Recent Bookings</h2>
          {loading ? (
            <div className="text-[#B9C2C9]">Loading...</div>
          ) : recentBookings.length === 0 ? (
            <div className="text-[#6B7280]">No recent bookings</div>
          ) : (
            <div className="space-y-4">
              {recentBookings.map((booking) => (
                <div
                  key={booking.id}
                  className="flex items-center justify-between p-4 bg-[rgba(255,255,255,0.02)] rounded-lg border border-[rgba(255,255,255,0.05)] hover:border-[rgba(59,164,255,0.3)] transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-lg bg-[rgba(59,164,255,0.1)] flex items-center justify-center border border-[rgba(59,164,255,0.2)]">
                      <Plane size={20} strokeWidth={1.5} className="text-[#3BA4FF]" />
                    </div>
                    <div>
                      <div className="text-white font-medium">{booking.airline_name}</div>
                      <div className="text-sm text-[#B9C2C9]">
                        {booking.origin} → {booking.destination} • {booking.amount_kg} kg
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    {booking.status === "CONFIRMED" && (
                      <span className="px-3 py-1 rounded-full bg-[rgba(16,185,129,0.1)] border border-[rgba(16,185,129,0.3)] text-[#10B981] text-xs font-medium">
                        Confirmed
                      </span>
                    )}
                    {booking.status === "PENDING" && (
                      <span className="px-3 py-1 rounded-full bg-[rgba(245,158,11,0.1)] border border-[rgba(245,158,11,0.3)] text-[#F59E0B] text-xs font-medium">
                        Pending
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

