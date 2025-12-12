/**
 * Dark Cinematic Search Capacity Page
 */

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Search, Plane, Calendar, Package, ArrowRight } from "lucide-react";
import { apiClient, AvailabilityUI, safeCall } from "../../services/api-cinematic";

export const SearchCapacityPage: React.FC<{
  onBook?: (availability: AvailabilityUI) => void;
}> = ({ onBook }) => {
  const [origin, setOrigin] = useState("");
  const [destination, setDestination] = useState("");
  const [date, setDate] = useState("");
  const [weight, setWeight] = useState("");
  const [results, setResults] = useState<AvailabilityUI[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSearch = async () => {
    if (!origin || !destination) {
      setError("Please enter origin and destination");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const data = await apiClient.getAvailability({ origin, destination, date });
      setResults(data);
    } catch (err: any) {
      setError(err?.message || "Search failed");
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  const FlightCard = ({ flight }: { flight: AvailabilityUI }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-[rgba(255,255,255,0.03)] border border-[rgba(255,255,255,0.08)] rounded-xl p-6 hover:bg-[rgba(255,255,255,0.05)] hover:border-[rgba(59,164,255,0.3)] transition-all group"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-lg bg-[rgba(59,164,255,0.1)] flex items-center justify-center border border-[rgba(59,164,255,0.2)]">
            <Plane size={20} strokeWidth={1.5} className="text-[#3BA4FF]" />
          </div>
          <div>
            <div className="text-white font-medium text-lg">{flight.airline_name}</div>
            <div className="text-sm text-[#B9C2C9]">{flight.flight_number}</div>
          </div>
        </div>
        {flight.status === "available" && (
          <span className="px-3 py-1 rounded-full bg-[rgba(16,185,129,0.1)] border border-[rgba(16,185,129,0.3)] text-[#10B981] text-xs font-medium">
            Available
          </span>
        )}
      </div>

      <div className="mb-4">
        <div className="text-2xl font-light text-white mb-1">
          {flight.origin} <span className="text-[#6B7280] mx-2">→</span> {flight.destination}
        </div>
        <div className="text-sm text-[#B9C2C9]">
          Departure: {new Date(flight.departure_time).toLocaleString()}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-6">
        <div>
          <div className="text-xs text-[#6B7280] mb-1">Capacity</div>
          <div className="text-white font-medium">{flight.available_kg} kg</div>
        </div>
        <div>
          <div className="text-xs text-[#6B7280] mb-1">Transit</div>
          <div className="text-white font-medium">{flight.transit_time}h</div>
        </div>
        <div>
          <div className="text-xs text-[#6B7280] mb-1">Est. Price</div>
          <div className="text-white font-medium">${flight.price_usd.toLocaleString()}</div>
        </div>
      </div>

      {onBook && (
        <button
          onClick={() => onBook(flight)}
          className="w-full py-3 px-4 bg-[#3BA4FF] hover:bg-[#2B94EF] text-white font-medium rounded-lg transition-all flex items-center justify-center gap-2 group-hover:shadow-[0_0_20px_rgba(59,164,255,0.3)]"
        >
          Book Now
          <ArrowRight size={16} strokeWidth={2} />
        </button>
      )}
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
            Find Available
            <br />
            <span className="text-[#3BA4FF]">Capacity</span>
          </h1>
          <p className="text-lg text-[#B9C2C9] max-w-2xl">
            Search real-time availability across global air cargo networks
          </p>
        </motion.div>

        {/* Search Form */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-[rgba(255,255,255,0.03)] border border-[rgba(255,255,255,0.08)] rounded-xl p-8 mb-8"
        >
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
            <div>
              <label className="block text-sm text-[#B9C2C9] mb-2">Origin (IATA)</label>
              <input
                type="text"
                value={origin}
                onChange={(e) => setOrigin(e.target.value.toUpperCase())}
                placeholder="BLR"
                className="w-full px-4 py-3 bg-[rgba(255,255,255,0.05)] border border-[rgba(255,255,255,0.08)] rounded-lg text-white placeholder-[#6B7280] focus:outline-none focus:border-[#3BA4FF] focus:ring-2 focus:ring-[rgba(59,164,255,0.2)]"
                maxLength={3}
              />
            </div>
            <div>
              <label className="block text-sm text-[#B9C2C9] mb-2">Destination (IATA)</label>
              <input
                type="text"
                value={destination}
                onChange={(e) => setDestination(e.target.value.toUpperCase())}
                placeholder="LHR"
                className="w-full px-4 py-3 bg-[rgba(255,255,255,0.05)] border border-[rgba(255,255,255,0.08)] rounded-lg text-white placeholder-[#6B7280] focus:outline-none focus:border-[#3BA4FF] focus:ring-2 focus:ring-[rgba(59,164,255,0.2)]"
                maxLength={3}
              />
            </div>
            <div>
              <label className="block text-sm text-[#B9C2C9] mb-2">Date</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-4 py-3 bg-[rgba(255,255,255,0.05)] border border-[rgba(255,255,255,0.08)] rounded-lg text-white focus:outline-none focus:border-[#3BA4FF] focus:ring-2 focus:ring-[rgba(59,164,255,0.2)]"
              />
            </div>
            <div>
              <label className="block text-sm text-[#B9C2C9] mb-2">Weight (kg)</label>
              <input
                type="number"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                placeholder="1000"
                className="w-full px-4 py-3 bg-[rgba(255,255,255,0.05)] border border-[rgba(255,255,255,0.08)] rounded-lg text-white placeholder-[#6B7280] focus:outline-none focus:border-[#3BA4FF] focus:ring-2 focus:ring-[rgba(59,164,255,0.2)]"
              />
            </div>
          </div>
          {error && <div className="text-[#EF4444] text-sm mb-4">{error}</div>}
          <button
            onClick={handleSearch}
            disabled={loading}
            className="w-full md:w-auto px-8 py-3 bg-[#3BA4FF] hover:bg-[#2B94EF] disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-all flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Searching...
              </>
            ) : (
              <>
                <Search size={20} strokeWidth={2} />
                Search Flights
              </>
            )}
          </button>
        </motion.div>

        {/* Results */}
        {results.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {results.map((flight) => (
              <FlightCard key={flight.id} flight={flight} />
            ))}
          </div>
        )}

        {!loading && results.length === 0 && origin && destination && (
          <div className="text-center py-12 text-[#6B7280]">
            No flights found. Try different search criteria.
          </div>
        )}
      </div>
    </div>
  );
};

