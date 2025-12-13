import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Truck, Package, DollarSign, Clock, BarChart3, Plane, RefreshCw } from "lucide-react";
import { apiClient, AvailabilityUI, BookingUI, safeCall } from "../services/api-cinematic";

type Props = {
  userEmail: string;
};

export const CarrierDashboardPage: React.FC<Props> = ({ userEmail }) => {
  const [bookings, setBookings] = useState<BookingUI[]>([]);
  const [availability, setAvailability] = useState<AvailabilityUI[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const [b, a] = await Promise.all([
        safeCall(() => apiClient.listBookings({ limit: 25 }), []),
        safeCall(() => apiClient.getAvailability({ origin: "JFK", destination: "LHR" }), []),
      ]);
      setBookings(b);
      setAvailability(a);
      setLoading(false);
    };
    load();
  }, []);

  const stats = useMemo(() => {
    const active = bookings.filter((b) => b.status === "IN_TRANSIT" || b.status === "CONFIRMED").length;
    const delivered = bookings.filter((b) => b.status === "DELIVERED").length;
    const revenue = bookings.reduce((sum, b) => sum + (b.amount_kg || 0) * 1.8, 0);
    const avgPrice = availability.length
      ? Math.round(availability.reduce((sum, f) => sum + f.price_usd, 0) / availability.length)
      : 0;
    return { active, delivered, revenue, avgPrice };
  }, [bookings, availability]);

  return (
    <div className="min-h-screen bg-white pt-24 pb-12 px-6 text-[#1A1A1A]">
      <div className="max-w-7xl mx-auto space-y-10">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-4xl md:text-5xl font-medium tracking-tight text-[#1A1A1A] mb-3">
              Carrier Command
            </h1>
            <p className="text-lg text-gray-500">Visibility into your cargo commitments & live rates.</p>
            <div className="text-xs text-gray-400 mt-2">Signed in as {userEmail}</div>
          </div>
          <button
            onClick={() => window.location.reload()}
            className="flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-200 text-sm font-medium bg-white hover:bg-gray-50"
          >
            <RefreshCw size={16} /> Refresh
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[
            { label: "Active Shipments", value: stats.active, icon: Truck, badge: "+6 today" },
            { label: "Delivered", value: stats.delivered, icon: Package, badge: "Last 7d" },
            { label: "Est. Revenue", value: `$${(stats.revenue / 1000).toFixed(1)}k`, icon: DollarSign, badge: "Mock calc" },
            { label: "Avg. Listed Price", value: `$${stats.avgPrice}`, icon: BarChart3, badge: "Live lanes" },
          ].map((card, idx) => (
            <motion.div
              key={card.label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm hover:shadow-lg hover:shadow-gray-100 transition-all"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="p-2 rounded-lg bg-blue-50 text-blue-600">
                  <card.icon size={18} />
                </div>
                <span className="text-[11px] font-semibold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full border border-emerald-100">
                  {card.badge}
                </span>
              </div>
              <div className="text-2xl font-bold text-[#1A1A1A]">{card.value}</div>
              <div className="text-sm text-gray-500">{card.label}</div>
            </motion.div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white border border-gray-200 rounded-2xl shadow-sm">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <div>
                <h2 className="text-xl font-bold text-[#1A1A1A]">Shipment & Cargo Details</h2>
                <p className="text-sm text-gray-500">Latest bookings with weights and status.</p>
              </div>
              <div className="text-xs text-gray-400">Auto-refresh every visit</div>
            </div>
            <div className="divide-y divide-gray-100">
              {loading && <div className="p-6 text-sm text-gray-500">Loading shipments...</div>}
              {!loading && bookings.length === 0 && <div className="p-6 text-sm text-gray-500">No bookings yet.</div>}
              {!loading &&
                bookings.slice(0, 10).map((b) => (
                  <div key={b.id} className="p-5 flex items-center justify-between hover:bg-gray-50 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="p-3 rounded-xl bg-blue-50 text-blue-600">
                        <Plane size={18} />
                      </div>
                      <div>
                        <div className="text-sm font-semibold text-[#1A1A1A]">
                          {b.airline_name || b.airline_id} • {b.flight_id?.slice(0, 6)}
                        </div>
                        <div className="text-xs text-gray-500">
                          {b.origin || "Origin"} → {b.destination || "Destination"}
                        </div>
                        <div className="text-xs text-gray-500 mt-1">ETA: {b.estimated_arrival || "TBD"}</div>
                      </div>
                    </div>
                    <div className="text-right space-y-1">
                      <div className="text-sm font-semibold text-[#1A1A1A]">{b.amount_kg} kg</div>
                      <div
                        className={`text-[11px] font-semibold px-2 py-1 rounded-full inline-block ${
                          b.status === "CONFIRMED"
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-100"
                            : b.status === "IN_TRANSIT"
                            ? "bg-blue-50 text-blue-700 border border-blue-100"
                            : "bg-amber-50 text-amber-700 border border-amber-100"
                        }`}
                      >
                        {b.status}
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded-2xl shadow-sm">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <div>
                <h2 className="text-xl font-bold text-[#1A1A1A]">Price Listings</h2>
                <p className="text-sm text-gray-500">Live lanes for carriers.</p>
              </div>
              <Clock size={16} className="text-gray-400" />
            </div>
            <div className="p-6 space-y-3">
              {loading && <div className="text-sm text-gray-500">Loading prices...</div>}
              {!loading &&
                availability.slice(0, 6).map((f) => (
                  <div key={f.id} className="p-4 rounded-xl border border-gray-100 bg-gray-50 hover:bg-white transition-colors">
                    <div className="flex items-center justify-between mb-1">
                      <div className="text-sm font-semibold text-[#1A1A1A]">
                        {f.origin} → {f.destination}
                      </div>
                      <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-1 rounded-full border border-emerald-100">
                        {f.available_kg} kg
                      </span>
                    </div>
                    <div className="text-xs text-gray-500 mb-2">{f.airline_name} • {f.flight_number}</div>
                    <div className="flex items-center justify-between">
                      <div className="text-lg font-bold text-[#1A1A1A]">${f.price_usd.toLocaleString()}</div>
                      <div className="text-[11px] text-gray-500">{f.transit_time}h transit</div>
                    </div>
                  </div>
                ))}
              {!loading && availability.length === 0 && (
                <div className="text-sm text-gray-500">No live price listings available.</div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};


