/**
 * Dark Cinematic Shipment Tracking Page
 */

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Search, Package, CheckCircle2, Clock, AlertTriangle, Truck, Plane } from "lucide-react";
import { apiClient, BookingUI, safeCall } from "../../services/api-cinematic";
import { mapBookingToTimeline, TimelineStep } from "../../components/ShipmentTimeline";

export const ShipmentTrackingPage: React.FC = () => {
  const [bookings, setBookings] = useState<BookingUI[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const data = await safeCall(() => apiClient.listBookings({ limit: 20 }), []);
        setBookings(data);
      } catch (err) {
        console.error("Failed to load bookings:", err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const filtered = bookings.filter(
    (b) => !searchQuery || b.id.toLowerCase().includes(searchQuery.toLowerCase()) || b.airline_name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const TimelineStep: React.FC<{ step: TimelineStep; isLast: boolean }> = ({ step, isLast }) => {
    const Icon =
      step.state === "completed"
        ? CheckCircle2
        : step.state === "delayed"
        ? AlertTriangle
        : step.key === "pickup"
        ? Truck
        : step.key === "main_transit"
        ? Plane
        : Clock;
    const color =
      step.state === "completed"
        ? "text-[#10B981]"
        : step.state === "in_progress"
        ? "text-[#3BA4FF]"
        : step.state === "delayed"
        ? "text-[#F59E0B]"
        : "text-[#6B7280]";
    const dotColor =
      step.state === "completed"
        ? "bg-[#10B981]"
        : step.state === "in_progress"
        ? "bg-[#3BA4FF]"
        : step.state === "delayed"
        ? "bg-[#F59E0B]"
        : "bg-[#333]";

    return (
      <div className="flex gap-4">
        <div className="flex flex-col items-center">
          <div className={`w-3 h-3 rounded-full ${dotColor} border-2 border-[#0A0A0A]`} />
          {!isLast && <div className="w-[2px] flex-1 bg-[rgba(255,255,255,0.08)] mt-2" />}
        </div>
        <div className="flex-1 pb-6">
          <div className="flex items-center justify-between mb-1">
            <div className={`flex items-center gap-2 text-sm font-medium ${color}`}>
              <Icon size={16} strokeWidth={1.5} />
              {step.title}
            </div>
            {step.timestamp && <div className="text-xs text-[#6B7280]">{new Date(step.timestamp).toLocaleString()}</div>}
          </div>
          {step.note && <div className="text-xs text-[#B9C2C9] mt-1">{step.note}</div>}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white p-8">
      <div className="max-w-7xl mx-auto">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-12">
          <h1 className="text-[clamp(3rem,8vw,6rem)] font-light tracking-tight text-white mb-4 leading-[1.1]">
            Track Your
            <br />
            <span className="text-[#3BA4FF]">Shipments</span>
          </h1>
          <p className="text-lg text-[#B9C2C9] max-w-2xl">Real-time tracking across your logistics network</p>
        </motion.div>

        {/* Search Bar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#6B7280]" size={20} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by booking ID or airline..."
              className="w-full pl-12 pr-4 py-3 bg-[rgba(255,255,255,0.05)] border border-[rgba(255,255,255,0.08)] rounded-lg text-white placeholder-[#6B7280] focus:outline-none focus:border-[#3BA4FF]"
            />
          </div>
        </motion.div>

        {/* Shipments List */}
        {loading ? (
          <div className="text-[#B9C2C9]">Loading shipments...</div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-12 text-[#6B7280]">No shipments found</div>
        ) : (
          <div className="space-y-6">
            {filtered.map((booking) => {
              const timeline = mapBookingToTimeline({ status: booking.status, created_at: booking.created_at });
              return (
                <motion.div
                  key={booking.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-[rgba(255,255,255,0.03)] border border-[rgba(255,255,255,0.08)] rounded-xl p-8"
                >
                  <div className="flex items-start justify-between mb-6">
                    <div>
                      <div className="text-white font-medium text-lg mb-1">{booking.airline_name}</div>
                      <div className="text-sm text-[#B9C2C9]">
                        Booking ID: {booking.id} • {booking.amount_kg} kg
                      </div>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${
                        booking.status === "CONFIRMED"
                          ? "bg-[rgba(16,185,129,0.1)] text-[#10B981] border border-[rgba(16,185,129,0.3)]"
                          : booking.status === "IN_TRANSIT"
                          ? "bg-[rgba(59,164,255,0.1)] text-[#3BA4FF] border border-[rgba(59,164,255,0.3)]"
                          : "bg-[rgba(245,158,11,0.1)] text-[#F59E0B] border border-[rgba(245,158,11,0.3)]"
                      }`}
                    >
                      {booking.status}
                    </span>
                  </div>

                  {/* Timeline */}
                  <div className="pl-4">
                    {timeline.map((step, idx) => (
                      <TimelineStep key={step.key} step={step} isLast={idx === timeline.length - 1} />
                    ))}
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

