/**
 * Dark Cinematic Rate Search & Bookings Page
 */

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, X, Plane, Ship, Zap, ArrowRight, CheckCircle2 } from "lucide-react";
import { apiClient, safeCall } from "../../services/api-cinematic";
import { generateMockQuotes, RateMode, RateQuote } from "../../services/api";

type QuoteRow = RateQuote & { source: "backend" | "mock" };

export const RateSearchBookingPage: React.FC<{
  onToast?: (msg: string, type?: "success" | "error" | "info") => void;
  onNavigate?: (path: string) => void;
}> = ({ onToast = () => {}, onNavigate = () => {} }) => {
  const [origin, setOrigin] = useState("BLR");
  const [destination, setDestination] = useState("LHR");
  const [mode, setMode] = useState<RateMode>("Air");
  const [weightKg, setWeightKg] = useState(500);
  const [date, setDate] = useState("");
  const [loading, setLoading] = useState(false);
  const [quotes, setQuotes] = useState<QuoteRow[]>([]);
  const [selected, setSelected] = useState<QuoteRow | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);

  const handleSearch = async () => {
    setLoading(true);
    try {
      let derived: QuoteRow[] = [];
      if (mode === "Air") {
        const flights = await safeCall(
          () => apiClient.getAvailability({ origin, destination, date: date || undefined }),
          []
        );
        derived = flights.slice(0, 3).map((f, idx) => ({
          id: `air-${f.id}`,
          mode: "Air" as RateMode,
          carrier: f.airline_name,
          transit_days: Math.ceil(f.transit_time / 24),
          total_usd: f.price_usd,
          breakdown: {
            linehaul: Math.round(f.price_usd * 0.72),
            fuel: Math.round(f.price_usd * 0.14),
            security: Math.round(f.price_usd * 0.06),
            other: Math.round(f.price_usd * 0.08),
          },
          available: f.status === "available",
          status: f.status === "available" ? "Instant" : "SoldOut",
          booking_payload: { flight_id: f.flight_id, airline_id: f.airline_id, amount_kg: weightKg },
          source: "backend" as const,
        }));
      }
      const mocked = generateMockQuotes({ origin, destination, mode, weightKg }).map((q) => ({
        ...q,
        source: "mock" as const,
      }));
      setQuotes(mode === "Air" ? [...derived, ...mocked] : mocked);
    } catch (err: any) {
      onToast(err?.message || "Search failed", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleBook = (quote: QuoteRow) => {
    setSelected(quote);
    setDrawerOpen(true);
  };

  const confirmBooking = async () => {
    if (!selected) return;
    setConfirming(true);
    try {
      if (selected.booking_payload && selected.mode === "Air") {
        const idk = `rate-${Date.now()}-${Math.random().toString(36).slice(2)}`;
        const booking = await apiClient.createBooking(selected.booking_payload, idk);
        onToast("Booking confirmed", "success");
        setDrawerOpen(false);
        onNavigate(`/bookings/${booking.id}`);
      } else {
        onToast("Booked (mocked for non-Air modes)", "info");
        setDrawerOpen(false);
      }
    } catch (err: any) {
      onToast(err?.message || "Booking failed", "error");
    } finally {
      setConfirming(false);
    }
  };

  const ModeIcon = mode === "Air" ? Plane : mode === "Ocean" ? Ship : Zap;

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white p-8">
      <div className="max-w-7xl mx-auto">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-12">
          <h1 className="text-[clamp(3rem,8vw,6rem)] font-light tracking-tight text-white mb-4 leading-[1.1]">
            Multi-Mode
            <br />
            <span className="text-[#3BA4FF]">Rate Search</span>
          </h1>
          <p className="text-lg text-[#B9C2C9] max-w-2xl">Compare rates across Air, Ocean, and Express modes</p>
        </motion.div>

        {/* Search Form */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-[rgba(255,255,255,0.03)] border border-[rgba(255,255,255,0.08)] rounded-xl p-8 mb-8"
        >
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
            <div>
              <label className="block text-sm text-[#B9C2C9] mb-2">Origin</label>
              <input
                type="text"
                value={origin}
                onChange={(e) => setOrigin(e.target.value.toUpperCase())}
                className="w-full px-4 py-3 bg-[rgba(255,255,255,0.05)] border border-[rgba(255,255,255,0.08)] rounded-lg text-white focus:outline-none focus:border-[#3BA4FF]"
                maxLength={3}
              />
            </div>
            <div>
              <label className="block text-sm text-[#B9C2C9] mb-2">Destination</label>
              <input
                type="text"
                value={destination}
                onChange={(e) => setDestination(e.target.value.toUpperCase())}
                className="w-full px-4 py-3 bg-[rgba(255,255,255,0.05)] border border-[rgba(255,255,255,0.08)] rounded-lg text-white focus:outline-none focus:border-[#3BA4FF]"
                maxLength={3}
              />
            </div>
            <div>
              <label className="block text-sm text-[#B9C2C9] mb-2">Weight (kg)</label>
              <input
                type="number"
                value={weightKg}
                onChange={(e) => setWeightKg(Number(e.target.value))}
                className="w-full px-4 py-3 bg-[rgba(255,255,255,0.05)] border border-[rgba(255,255,255,0.08)] rounded-lg text-white focus:outline-none focus:border-[#3BA4FF]"
              />
            </div>
            <div>
              <label className="block text-sm text-[#B9C2C9] mb-2">Date</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-4 py-3 bg-[rgba(255,255,255,0.05)] border border-[rgba(255,255,255,0.08)] rounded-lg text-white focus:outline-none focus:border-[#3BA4FF]"
              />
            </div>
          </div>

          {/* Mode Selector */}
          <div className="flex gap-2 mb-4">
            {(["Air", "Ocean", "Express"] as RateMode[]).map((m) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={`px-6 py-2 rounded-lg font-medium transition-all ${
                  mode === m
                    ? "bg-[#3BA4FF] text-white shadow-[0_0_20px_rgba(59,164,255,0.3)]"
                    : "bg-[rgba(255,255,255,0.05)] text-[#B9C2C9] hover:bg-[rgba(255,255,255,0.08)]"
                }`}
              >
                {m}
              </button>
            ))}
          </div>

          <button
            onClick={handleSearch}
            disabled={loading}
            className="px-8 py-3 bg-[#3BA4FF] hover:bg-[#2B94EF] disabled:opacity-50 text-white font-medium rounded-lg transition-all flex items-center gap-2"
          >
            <Search size={20} strokeWidth={2} />
            {loading ? "Searching..." : "Search Rates"}
          </button>
        </motion.div>

        {/* Quotes Table */}
        {quotes.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-[rgba(255,255,255,0.03)] border border-[rgba(255,255,255,0.08)] rounded-xl p-8 overflow-x-auto"
          >
            <table className="w-full">
              <thead>
                <tr className="border-b border-[rgba(255,255,255,0.08)]">
                  <th className="text-left py-4 px-4 text-sm text-[#B9C2C9] font-medium">Mode</th>
                  <th className="text-left py-4 px-4 text-sm text-[#B9C2C9] font-medium">Carrier</th>
                  <th className="text-left py-4 px-4 text-sm text-[#B9C2C9] font-medium">Transit</th>
                  <th className="text-left py-4 px-4 text-sm text-[#B9C2C9] font-medium">Price</th>
                  <th className="text-left py-4 px-4 text-sm text-[#B9C2C9] font-medium">Status</th>
                  <th className="text-left py-4 px-4 text-sm text-[#B9C2C9] font-medium"></th>
                </tr>
              </thead>
              <tbody>
                {quotes.map((quote) => (
                  <tr
                    key={quote.id}
                    className="border-b border-[rgba(255,255,255,0.05)] hover:bg-[rgba(255,255,255,0.02)] transition-colors"
                  >
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-2">
                        <ModeIcon size={16} strokeWidth={1.5} className="text-[#3BA4FF]" />
                        <span className="text-white">{quote.mode}</span>
                      </div>
                    </td>
                    <td className="py-4 px-4 text-white">{quote.carrier}</td>
                    <td className="py-4 px-4 text-[#B9C2C9]">{quote.transit_days} days</td>
                    <td className="py-4 px-4 text-white font-medium">${quote.total_usd.toLocaleString()}</td>
                    <td className="py-4 px-4">
                      <span
                        className={`px-2 py-1 rounded text-xs ${
                          quote.status === "Instant"
                            ? "bg-[rgba(16,185,129,0.1)] text-[#10B981] border border-[rgba(16,185,129,0.3)]"
                            : "bg-[rgba(245,158,11,0.1)] text-[#F59E0B] border border-[rgba(245,158,11,0.3)]"
                        }`}
                      >
                        {quote.status}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <button
                        onClick={() => handleBook(quote)}
                        className="px-4 py-2 bg-[#3BA4FF] hover:bg-[#2B94EF] text-white text-sm font-medium rounded-lg transition-all"
                      >
                        Book
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </motion.div>
        )}

        {/* Booking Drawer */}
        <AnimatePresence>
          {drawerOpen && selected && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-end justify-center p-4"
              onClick={() => setDrawerOpen(false)}
            >
              <motion.div
                initial={{ y: "100%" }}
                animate={{ y: 0 }}
                exit={{ y: "100%" }}
                onClick={(e) => e.stopPropagation()}
                className="bg-[#0F0F10] border border-[rgba(255,255,255,0.08)] rounded-t-2xl p-8 w-full max-w-2xl max-h-[80vh] overflow-y-auto"
              >
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-medium text-white">Confirm Booking</h2>
                  <button onClick={() => setDrawerOpen(false)} className="text-[#B9C2C9] hover:text-white">
                    <X size={24} />
                  </button>
                </div>
                <div className="space-y-4 mb-6">
                  <div>
                    <label className="block text-sm text-[#B9C2C9] mb-2">Shipper</label>
                    <input
                      type="text"
                      className="w-full px-4 py-3 bg-[rgba(255,255,255,0.05)] border border-[rgba(255,255,255,0.08)] rounded-lg text-white"
                      defaultValue="SkySync Shipper"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-[#B9C2C9] mb-2">Consignee</label>
                    <input
                      type="text"
                      className="w-full px-4 py-3 bg-[rgba(255,255,255,0.05)] border border-[rgba(255,255,255,0.08)] rounded-lg text-white"
                      defaultValue="SkySync Consignee"
                    />
                  </div>
                </div>
                <button
                  onClick={confirmBooking}
                  disabled={confirming}
                  className="w-full py-3 px-4 bg-[#3BA4FF] hover:bg-[#2B94EF] disabled:opacity-50 text-white font-medium rounded-lg transition-all flex items-center justify-center gap-2"
                >
                  {confirming ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Confirming...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 size={20} />
                      Confirm Booking
                    </>
                  )}
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

