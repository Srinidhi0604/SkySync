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
    <div className="flex-1 p-6 z-10 relative overflow-y-auto">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-end justify-between mb-4">
          <div>
            <h2 className="text-lg font-bold text-white">Rate Search & Booking</h2>
            <p className="text-[11px] text-[#666]">Freightos-style quote compare across modes. Air uses backend capacity; others are UI-mocked.</p>
          </div>
          <div className="text-[11px] text-[#666]">
            {totalCount > 0 ? (
              <>
                Quotes: <span className="text-white">{totalCount}</span> · Instant: <span className="text-white">{instantCount}</span>
              </>
            ) : (
              "Run a search to see quotes"
            )}
          </div>
        </div>

        <div className="bg-[#0a0a0a]/90 backdrop-blur-sm border border-[#1f1f1f] rounded-2xl p-6 shadow-xl shadow-black/40">
          <div className="grid grid-cols-1 md:grid-cols-6 gap-4 items-end">
            <div>
              <label className="text-xs text-[#666] uppercase tracking-wider block mb-2">Origin</label>
              <input
                list="iata"
                aria-label="Origin"
                value={origin}
                onChange={(e) => setOrigin(e.target.value.toUpperCase())}
                className="w-full bg-[#111] border border-[#222] rounded-lg px-4 py-3 text-sm text-white focus:outline-none focus:border-white/50"
              />
            </div>
            <div>
              <label className="text-xs text-[#666] uppercase tracking-wider block mb-2">Destination</label>
              <input
                list="iata"
                aria-label="Destination"
                value={destination}
                onChange={(e) => setDestination(e.target.value.toUpperCase())}
                className="w-full bg-[#111] border border-[#222] rounded-lg px-4 py-3 text-sm text-white focus:outline-none focus:border-white/50"
              />
            </div>
            <div>
              <label className="text-xs text-[#666] uppercase tracking-wider block mb-2">Mode</label>
              <select
                aria-label="Mode"
                value={mode}
                onChange={(e) => setMode(e.target.value as RateMode)}
                className="w-full bg-[#111] border border-[#222] rounded-lg px-3 py-3 text-sm text-white"
              >
                <option value="Air">Air</option>
                <option value="Ocean">Ocean</option>
                <option value="Express">Express</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-[#666] uppercase tracking-wider block mb-2">Weight (kg)</label>
              <input
                aria-label="Weight"
                type="number"
                value={weightKg}
                onChange={(e) => setWeightKg(Number(e.target.value))}
                className="w-full bg-[#111] border border-[#222] rounded-lg px-3 py-3 text-sm text-white"
              />
            </div>
            <div>
              <label className="text-xs text-[#666] uppercase tracking-wider block mb-2">Volume (optional)</label>
              <input
                aria-label="Volume"
                type="number"
                value={volume}
                onChange={(e) => setVolume(e.target.value === "" ? "" : Number(e.target.value))}
                className="w-full bg-[#111] border border-[#222] rounded-lg px-3 py-3 text-sm text-white"
              />
            </div>
            <div>
              <label className="text-xs text-[#666] uppercase tracking-wider block mb-2">Departure window</label>
              <div className="flex gap-2">
                <input
                  aria-label="Departure date"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full bg-[#111] border border-[#222] rounded-lg px-3 py-3 text-sm text-white"
                />
                <button
                  onClick={onSearch}
                  disabled={loading}
                  className="px-4 py-3 bg-white text-black text-sm font-semibold rounded-lg hover:bg-[#ddd] transition-colors flex items-center gap-2"
                >
                  <Search size={16} />
                  {loading ? "Searching..." : "Search"}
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
            <div className="mt-4 flex items-center gap-2 text-red-300 text-xs bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
              <AlertCircle size={14} />
              {error}
            </div>
          )}
        </div>

        <div className="mt-6 bg-[#0a0a0a]/90 backdrop-blur-sm border border-[#1f1f1f] rounded-2xl p-6 shadow-xl shadow-black/40">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-sm font-semibold text-white">Instant Quote Results</h3>
            <div className="text-[10px] text-[#666]">Click Book to open details panel</div>
          </div>

          {loading ? (
            <div className="space-y-2">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-16 rounded-lg bg-[#111] border border-[#222] animate-pulse" />
              ))}
            </div>
          ) : quotes.length === 0 ? (
            <div className="text-[#666] text-sm py-8 text-center">No results yet</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-[11px] text-[#666]">
                  <tr>
                    <th className="text-left py-2">Mode</th>
                    <th className="text-left py-2">Carrier</th>
                    <th className="text-left py-2">Transit</th>
                    <th className="text-left py-2">Price</th>
                    <th className="text-left py-2">Capacity</th>
                    <th className="text-left py-2">Status</th>
                    <th className="text-right py-2"></th>
                  </tr>
                </thead>
                <tbody className="text-white">
                  {quotes.map((q) => {
                    const Icon = modeIcon(q.mode);
                    const badge =
                      q.status === "Instant"
                        ? "bg-emerald-500/15 text-emerald-200 border-emerald-500/30"
                        : q.status === "OnRequest"
                        ? "bg-amber-500/15 text-amber-200 border-amber-500/30"
                        : "bg-[#222] text-[#aaa] border-[#333]";
                    return (
                      <tr key={q.id} className="border-t border-[#1f1f1f]">
                        <td className="py-3">
                          <div className="flex items-center gap-2">
                            <Icon size={16} className="text-white/80" />
                            <span>{q.mode}</span>
                          </div>
                          <div className="text-[10px] text-[#666]">{q.source === "backend" ? "Backed by capacity" : "Mocked"}</div>
                        </td>
                        <td className="py-3">{q.carrier}</td>
                        <td className="py-3">{q.transit_days}d</td>
                        <td className="py-3">
                          <div className="font-semibold">${q.total_usd.toLocaleString()}</div>
                          <div className="text-[10px] text-[#666]">
                            L:{q.breakdown.linehaul} F:{q.breakdown.fuel} S:{q.breakdown.security}
                          </div>
                        </td>
                        <td className="py-3">{q.available ? "Available" : "Limited"}</td>
                        <td className="py-3">
                          <span className={`text-[10px] px-2 py-1 rounded-full border ${badge}`}>{q.status}</span>
                        </td>
                        <td className="py-3 text-right">
                          <button
                            className="px-3 py-2 bg-white text-black text-xs font-semibold rounded-lg hover:bg-[#ddd] disabled:opacity-50"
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
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
            onClick={() => setSelected(null)}
          >
            <motion.div
              initial={{ x: 420 }}
              animate={{ x: 0 }}
              exit={{ x: 420 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="absolute right-0 top-0 h-full w-full max-w-md bg-[#0a0a0a] border-l border-[#222] p-6 overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h3 className="text-lg font-bold text-white">Create Booking</h3>
                  <p className="text-xs text-[#666]">{selected.mode} · {selected.carrier}</p>
                </div>
                <button className="text-[#666] hover:text-white" onClick={() => setSelected(null)}>
                  <X size={18} />
                </button>
              </div>

              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-[#111] border border-[#222]">
                  <div className="text-xs text-[#666] mb-2">Quote Summary</div>
                  <div className="flex justify-between text-sm">
                    <span>Total</span>
                    <span className="font-semibold">${selected.total_usd.toLocaleString()}</span>
                  </div>
                  <div className="mt-2 text-[10px] text-[#666]">
                    Linehaul ${selected.breakdown.linehaul} · Fuel ${selected.breakdown.fuel} · Security ${selected.breakdown.security} · Other ${selected.breakdown.other}
                  </div>
                </div>

                <div>
                  <label className="text-xs text-[#666] uppercase tracking-wider block mb-2">Cargo weight (kg)</label>
                  <input
                    type="number"
                    value={weightKg}
                    onChange={(e) => setWeightKg(Number(e.target.value))}
                    className="w-full bg-[#111] border border-[#222] rounded-lg px-3 py-3 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="text-xs text-[#666] uppercase tracking-wider block mb-2">Shipper</label>
                  <input value={shipper} onChange={(e) => setShipper(e.target.value)} className="w-full bg-[#111] border border-[#222] rounded-lg px-3 py-3 text-sm text-white" />
                </div>
                <div>
                  <label className="text-xs text-[#666] uppercase tracking-wider block mb-2">Consignee</label>
                  <input value={consignee} onChange={(e) => setConsignee(e.target.value)} className="w-full bg-[#111] border border-[#222] rounded-lg px-3 py-3 text-sm text-white" />
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {[
                    { key: "dgr", label: "DGR" },
                    { key: "pharma", label: "Pharma" },
                    { key: "oversized", label: "Oversized" },
                  ].map((f) => (
                    <button
                      key={f.key}
                      className={`px-3 py-2 rounded-lg border text-xs ${
                        (special as any)[f.key] ? "bg-white text-black border-white" : "bg-[#111] text-white border-[#222] hover:border-white/30"
                      }`}
                      onClick={() => setSpecial((s) => ({ ...s, [f.key]: !(s as any)[f.key] }))}
                      type="button"
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                {confirmedId && (
                  <div className="flex items-center gap-2 text-emerald-200 text-xs bg-emerald-500/10 border border-emerald-500/20 rounded-lg px-3 py-2">
                    <CheckCircle2 size={14} />
                    Booking Confirmed ({confirmedId})
                  </div>
                )}

                <button
                  onClick={confirmBooking}
                  disabled={confirming}
                  className="w-full py-3 bg-white text-black font-semibold rounded-lg hover:bg-[#ddd] transition-colors disabled:opacity-50"
                >
                  {confirming ? "Confirming..." : "Confirm Booking"}
                </button>
                <button onClick={() => setSelected(null)} className="w-full py-3 bg-[#111] text-white border border-[#222] font-semibold rounded-lg hover:bg-[#151515] transition-colors">
                  Cancel
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};


