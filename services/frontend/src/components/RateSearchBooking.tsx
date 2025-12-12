import React, { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, X, CheckCircle2, AlertCircle, Ship, Plane, Zap } from "lucide-react";
import { apiClient, generateMockQuotes, RateMode, RateQuote } from "../services/api";

type QuoteRow = RateQuote & { source: "backend" | "mock" };

const modeIcon = (m: RateMode) => (m === "Air" ? Plane : m === "Ocean" ? Ship : Zap);

const iataSuggestions = ["DEL", "DXB", "SIN", "LHR", "JFK", "SFO", "HKG", "FRA", "AMS", "BOM", "BLR", "NRT", "ICN"];

export const RateSearchBookingView: React.FC<{
  onToast: (msg: string, type?: "success" | "error" | "info") => void;
  onNavigate: (path: string) => void;
}> = ({ onToast, onNavigate }) => {
  const [origin, setOrigin] = useState("DEL");
  const [destination, setDestination] = useState("LHR");
  const [mode, setMode] = useState<RateMode>("Air");
  const [weightKg, setWeightKg] = useState(500);
  const [volume, setVolume] = useState<number | "">("");
  const [date, setDate] = useState<string>("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [quotes, setQuotes] = useState<QuoteRow[]>([]);

  const [selected, setSelected] = useState<QuoteRow | null>(null);
  const [shipper, setShipper] = useState("SkySync Shipper");
  const [consignee, setConsignee] = useState("SkySync Consignee");
  const [special, setSpecial] = useState<{ dgr: boolean; pharma: boolean; oversized: boolean }>({ dgr: false, pharma: false, oversized: false });
  const [confirming, setConfirming] = useState(false);
  const [confirmedId, setConfirmedId] = useState<string | null>(null);

  const onSearch = async () => {
    setError("");
    setConfirmedId(null);
    setLoading(true);
    try {
      // Air mode: attempt to use real backend search capacity (repo: /search)
      let derived: QuoteRow[] = [];
      if (mode === "Air") {
        const flights = await apiClient.availability({ origin, destination, date: date || undefined });
        derived = flights.slice(0, 4).map((f: any, idx: number) => ({
          id: `air-${f.flight_id || f.id}`,
          mode: "Air",
          carrier: f.airline_id,
          transit_days: 2 + idx,
          total_usd: Math.round(Math.max(250, weightKg * 1.2) * (1.05 - idx * 0.05)),
          breakdown: {
            linehaul: Math.round(weightKg * (0.7 + idx * 0.02)),
            fuel: Math.round(weightKg * 0.18),
            security: Math.round(weightKg * 0.08),
            other: Math.round(weightKg * 0.06),
          },
          available: (f.available_kg ?? 0) >= weightKg,
          status: (f.available_kg ?? 0) >= weightKg ? "Instant" : "OnRequest",
          booking_payload: { flight_id: f.flight_id || f.id, airline_id: f.airline_id, amount_kg: weightKg },
          source: "backend",
        }));
      }

      const mocked = generateMockQuotes({ origin, destination, mode, weightKg }).map((q) => ({ ...q, source: "mock" as const }));
      const merged = mode === "Air" ? [...derived, ...mocked] : mocked;
      setQuotes(merged);
      if (merged.length === 0) setError("No quotes found");
    } catch (err: any) {
      setError(err.message || "Search failed");
    } finally {
      setLoading(false);
    }
  };

  const onBook = (q: QuoteRow) => {
    setSelected(q);
    setConfirmedId(null);
    setConfirming(false);
  };

  const confirmBooking = async () => {
    if (!selected) return;
    setConfirming(true);
    setError("");
    try {
      // If we have a real payload (Air), call backend booking endpoint. Else mock-confirm locally.
      if (selected.booking_payload && selected.mode === "Air") {
        const idk = `rate-${Date.now()}-${Math.random().toString(36).slice(2)}`;
        const booking = await apiClient.createBooking(selected.booking_payload, idk);
        onToast("Booking confirmed", "success");
        setConfirmedId(booking.id);
        onNavigate(`/bookings/${booking.id}`);
      } else {
        const mockId = `mock-bkg-${Date.now()}`;
        onToast("Booked (mocked for non-Air modes)", "info");
        setConfirmedId(mockId);
        onNavigate(`/bookings/${mockId}`);
      }
    } catch (err: any) {
      const msg = err.message || "Booking failed";
      onToast(msg, "error");
      setError(msg);
    } finally {
      setConfirming(false);
    }
  };

  const totalCount = quotes.length;
  const instantCount = quotes.filter((q) => q.status === "Instant" && q.available).length;

  return (
    <div className="flex-1 p-0 z-10 relative overflow-y-auto text-[#1A1A1A]">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-end justify-between mb-4">
          <div>
            <h2 className="text-lg font-bold text-[#1A1A1A]">Rate Search & Booking</h2>
            <p className="text-sm text-gray-500">Freightos-style quote compare across modes. Air uses backend capacity; others are UI-mocked.</p>
          </div>
          <div className="text-sm text-gray-500">
            {totalCount > 0 ? (
              <>
                Quotes: <span className="text-[#1A1A1A] font-semibold">{totalCount}</span> · Instant: <span className="text-[#1A1A1A] font-semibold">{instantCount}</span>
              </>
            ) : (
              "Run a search to see quotes"
            )}
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
          <div className="grid grid-cols-1 md:grid-cols-6 gap-4 items-end">
            <div>
              <label className="text-xs text-gray-500 uppercase tracking-wider block mb-2 font-semibold">Origin</label>
              <input
                list="iata"
                aria-label="Origin"
                value={origin}
                onChange={(e) => setOrigin(e.target.value.toUpperCase())}
                className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 text-sm text-[#1A1A1A] focus:outline-none focus:border-[#1A1A1A] focus:ring-1 focus:ring-[#1A1A1A] transition-colors"
              />
            </div>
            <div>
              <label className="text-xs text-gray-500 uppercase tracking-wider block mb-2 font-semibold">Destination</label>
              <input
                list="iata"
                aria-label="Destination"
                value={destination}
                onChange={(e) => setDestination(e.target.value.toUpperCase())}
                className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 text-sm text-[#1A1A1A] focus:outline-none focus:border-[#1A1A1A] focus:ring-1 focus:ring-[#1A1A1A] transition-colors"
              />
            </div>
            <div>
              <label className="text-xs text-gray-500 uppercase tracking-wider block mb-2 font-semibold">Mode</label>
              <select
                aria-label="Mode"
                value={mode}
                onChange={(e) => setMode(e.target.value as RateMode)}
                className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-3 text-sm text-[#1A1A1A] focus:outline-none focus:border-[#1A1A1A] focus:ring-1 focus:ring-[#1A1A1A]"
              >
                <option value="Air">Air</option>
                <option value="Ocean">Ocean</option>
                <option value="Express">Express</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-gray-500 uppercase tracking-wider block mb-2 font-semibold">Weight (kg)</label>
              <input
                aria-label="Weight"
                type="number"
                value={weightKg}
                onChange={(e) => setWeightKg(Number(e.target.value))}
                className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-3 text-sm text-[#1A1A1A] focus:outline-none focus:border-[#1A1A1A] focus:ring-1 focus:ring-[#1A1A1A]"
              />
            </div>
            <div>
              <label className="text-xs text-gray-500 uppercase tracking-wider block mb-2 font-semibold">Volume (optional)</label>
              <input
                aria-label="Volume"
                type="number"
                value={volume}
                onChange={(e) => setVolume(e.target.value === "" ? "" : Number(e.target.value))}
                className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-3 text-sm text-[#1A1A1A] focus:outline-none focus:border-[#1A1A1A] focus:ring-1 focus:ring-[#1A1A1A]"
              />
            </div>
            <div>
              <label className="text-xs text-gray-500 uppercase tracking-wider block mb-2 font-semibold">Departure window</label>
              <div className="flex gap-2">
                <input
                  aria-label="Departure date"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-3 text-sm text-[#1A1A1A] focus:outline-none focus:border-[#1A1A1A] focus:ring-1 focus:ring-[#1A1A1A]"
                />
                <button
                  onClick={onSearch}
                  disabled={loading}
                  className="px-4 py-3 bg-[#1A1A1A] text-white text-sm font-semibold rounded-lg hover:bg-black transition-colors flex items-center gap-2"
                >
                  <Search size={16} />
                  {loading ? "..." : "Search"}
                </button>
              </div>
            </div>
          </div>

          <datalist id="iata">
            {iataSuggestions.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>

          {error && (
            <div className="mt-4 flex items-center gap-2 text-red-600 text-xs bg-red-50 border border-red-100 rounded-lg px-3 py-2">
              <AlertCircle size={14} />
              {error}
            </div>
          )}
        </div>

        <div className="mt-6 bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-sm font-bold text-[#1A1A1A]">Instant Quote Results</h3>
            <div className="text-xs text-gray-500">Click Book to open details panel</div>
          </div>

          {loading ? (
            <div className="space-y-2">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-16 rounded-lg bg-gray-50 border border-gray-100 animate-pulse" />
              ))}
            </div>
          ) : quotes.length === 0 ? (
            <div className="text-gray-400 text-sm py-8 text-center">No results yet</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-xs text-gray-500 font-semibold uppercase tracking-wider">
                  <tr>
                    <th className="text-left py-3 px-4 bg-gray-50 rounded-l-lg">Mode</th>
                    <th className="text-left py-3 px-4 bg-gray-50">Carrier</th>
                    <th className="text-left py-3 px-4 bg-gray-50">Transit</th>
                    <th className="text-left py-3 px-4 bg-gray-50">Price</th>
                    <th className="text-left py-3 px-4 bg-gray-50">Capacity</th>
                    <th className="text-left py-3 px-4 bg-gray-50">Status</th>
                    <th className="text-right py-3 px-4 bg-gray-50 rounded-r-lg"></th>
                  </tr>
                </thead>
                <tbody className="text-[#1A1A1A]">
                  {quotes.map((q) => {
                    const Icon = modeIcon(q.mode);
                    const badge =
                      q.status === "Instant"
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : q.status === "OnRequest"
                        ? "bg-amber-50 text-amber-700 border-amber-200"
                        : "bg-gray-100 text-gray-500 border-gray-200";
                    return (
                      <tr key={q.id} className="border-b border-gray-100 hover:bg-gray-50/50 transition-colors">
                        <td className="py-4 px-4">
                          <div className="flex items-center gap-2 font-medium">
                            <Icon size={16} className="text-blue-600" />
                            <span>{q.mode}</span>
                          </div>
                          <div className="text-xs text-gray-500">{q.source === "backend" ? "Backed by capacity" : "Mocked"}</div>
                        </td>
                        <td className="py-4 px-4 font-medium">{q.carrier}</td>
                        <td className="py-4 px-4 text-gray-600">{q.transit_days}d</td>
                        <td className="py-4 px-4">
                          <div className="font-bold">${q.total_usd.toLocaleString()}</div>
                          <div className="text-xs text-gray-500">
                            L:{q.breakdown.linehaul} F:{q.breakdown.fuel} S:{q.breakdown.security}
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <span className={`text-xs px-2 py-1 rounded-full ${q.available ? "text-emerald-700 bg-emerald-50" : "text-red-700 bg-red-50"}`}>
                            {q.available ? "Available" : "Limited"}
                          </span>
                        </td>
                        <td className="py-4 px-4">
                          <span className={`text-xs px-2 py-1 rounded-full border ${badge}`}>{q.status}</span>
                        </td>
                        <td className="py-4 px-4 text-right">
                          <button
                            className="px-4 py-2 bg-[#1A1A1A] text-white text-xs font-semibold rounded-lg hover:bg-black disabled:opacity-50 transition-colors shadow-sm"
                            disabled={!q.available}
                            onClick={() => onBook(q)}
                          >
                            Book
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Slide-over booking panel */}
      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/20 backdrop-blur-sm"
            onClick={() => setSelected(null)}
          >
            <motion.div
              initial={{ x: 480 }}
              animate={{ x: 0 }}
              exit={{ x: 480 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              className="absolute right-0 top-0 h-full w-full max-w-md bg-white border-l border-gray-200 p-8 overflow-y-auto shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-start mb-8">
                <div>
                  <h3 className="text-xl font-bold text-[#1A1A1A]">Create Booking</h3>
                  <div className="flex items-center gap-2 text-sm text-gray-500 mt-1">
                    <span className="font-medium text-blue-600">{selected.mode}</span>
                    <span>•</span>
                    <span>{selected.carrier}</span>
                  </div>
                </div>
                <button className="p-2 text-gray-400 hover:text-[#1A1A1A] hover:bg-gray-100 rounded-full transition-colors" onClick={() => setSelected(null)}>
                  <X size={20} />
                </button>
              </div>

              <div className="space-y-6">
                <div className="p-5 rounded-2xl bg-gray-50 border border-gray-100">
                  <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Quote Summary</div>
                  <div className="flex justify-between text-base mb-2">
                    <span className="text-gray-600">Total Price</span>
                    <span className="font-bold text-[#1A1A1A] text-lg">${selected.total_usd.toLocaleString()}</span>
                  </div>
                  <div className="pt-3 border-t border-gray-200 text-xs text-gray-500 flex flex-wrap gap-x-3 gap-y-1">
                    <span>Linehaul ${selected.breakdown.linehaul}</span>
                    <span>Fuel ${selected.breakdown.fuel}</span>
                    <span>Security ${selected.breakdown.security}</span>
                    <span>Other ${selected.breakdown.other}</span>
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-2">Cargo weight (kg)</label>
                  <input
                    type="number"
                    value={weightKg}
                    onChange={(e) => setWeightKg(Number(e.target.value))}
                    className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-[#1A1A1A] focus:outline-none focus:border-[#1A1A1A] focus:ring-1 focus:ring-[#1A1A1A]"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-2">Shipper</label>
                  <input value={shipper} onChange={(e) => setShipper(e.target.value)} className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-[#1A1A1A] focus:outline-none focus:border-[#1A1A1A] focus:ring-1 focus:ring-[#1A1A1A]" />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-2">Consignee</label>
                  <input value={consignee} onChange={(e) => setConsignee(e.target.value)} className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-[#1A1A1A] focus:outline-none focus:border-[#1A1A1A] focus:ring-1 focus:ring-[#1A1A1A]" />
                </div>

                <div className="grid grid-cols-3 gap-3">
                  {[
                    { key: "dgr", label: "DGR" },
                    { key: "pharma", label: "Pharma" },
                    { key: "oversized", label: "Oversized" },
                  ].map((f) => (
                    <button
                      key={f.key}
                      className={`px-3 py-2.5 rounded-xl border text-sm font-medium transition-all ${
                        (special as any)[f.key] 
                          ? "bg-[#1A1A1A] text-white border-[#1A1A1A]" 
                          : "bg-white text-gray-600 border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                      }`}
                      onClick={() => setSpecial((s) => ({ ...s, [f.key]: !(s as any)[f.key] }))}
                      type="button"
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                {confirmedId && (
                  <div className="flex items-center gap-2 text-emerald-700 text-sm font-medium bg-emerald-50 border border-emerald-100 rounded-xl px-4 py-3">
                    <CheckCircle2 size={18} className="text-emerald-600" />
                    Booking Confirmed ({confirmedId})
                  </div>
                )}

                <div className="pt-2 flex flex-col gap-3">
                  <button
                    onClick={confirmBooking}
                    disabled={confirming}
                    className="w-full py-3.5 bg-[#1A1A1A] text-white font-bold rounded-xl hover:bg-black transition-colors disabled:opacity-50 shadow-lg shadow-gray-200"
                  >
                    {confirming ? "Confirming..." : "Confirm Booking"}
                  </button>
                  <button 
                    onClick={() => setSelected(null)} 
                    className="w-full py-3.5 bg-white text-[#1A1A1A] border border-gray-200 font-bold rounded-xl hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
