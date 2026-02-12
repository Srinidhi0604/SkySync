import React, { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bot, Send, Sparkles, Plane, Clock, Package, DollarSign, AlertCircle } from "lucide-react";
import { apiClient, AvailabilityUI, safeCall } from "../services/api-cinematic";

type Message = { sender: "user" | "assistant"; text: string };

type Props = {
  onBook: (flight: { flight_id: string; airline_id: string; flight_number: string; available_kg: number }, amount: number) => void;
  showToast: (msg: string, type?: "success" | "error" | "info") => void;
  userRole: string;
};

const quickPrompts = [
  "Book 800kg from BLR to LHR tomorrow",
  "Find cheapest capacity JFK to LAX this week",
  "Show fast flights from SIN to FRA",
  "Compare rates DEL to AMS",
];

function parseQuery(message: string) {
  const airports = message.toUpperCase().match(/\b[A-Z]{3}\b/g) || [];
  const numbers = message.match(/\d{2,5}/g);
  const weight = numbers ? Number(numbers[0]) : 500;
  const dateMatch = message.match(/\b\d{4}-\d{2}-\d{2}\b/);
  const date = dateMatch ? dateMatch[0] : "";
  return {
    origin: airports[0] || "",
    destination: airports[1] || "",
    weight,
    date,
  };
}

export const AIChatBooking: React.FC<Props> = ({ onBook, showToast, userRole }) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      sender: "assistant",
      text: `👋 Hello! I'm your AI booking assistant. Tell me your shipment details (origin, destination, weight) and I'll find the best rates for you.\n\nTry: "Find 500kg capacity from JFK to LHR"`,
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<AvailabilityUI[]>([]);
  const [approval, setApproval] = useState<any | null>(null);
  const [fallback, setFallback] = useState<any | null>(null);

  const lastAssistantMessage = useMemo(() => messages.filter((m) => m.sender === "assistant").slice(-1)[0], [messages]);

  const sendMessage = async (text: string) => {
    if (!text.trim()) return;
    const userMsg: Message = { sender: "user", text };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");

    setLoading(true);
    setMessages((prev) => [...prev, { sender: "assistant", text: "Searching live capacity and estimating pricing..." }]);

    // IMPORTANT: Do not call /chat/* endpoints (they are not present on the current backend).
    // Instead: parse intent client-side and use existing availability endpoint.
    const parsed = parseQuery(text);
    if (!parsed.origin || !parsed.destination) {
      setLoading(false);
      setMessages((prev) => [
        ...prev,
        {
          sender: "assistant",
          text: "Please include an origin and destination airport code (e.g., BLR to LHR).",
        },
      ]);
      return;
    }

    const quotes = await safeCall(
      () => apiClient.getAvailability({ origin: parsed.origin, destination: parsed.destination, date: parsed.date }),
      [],
      () => {} // Don't show error toast, we'll handle it gracefully
    );

    setResults(quotes);
    setApproval(null);
    setFallback(null);
    setLoading(false);

    if (quotes.length === 0) {
      setMessages((prev) => [
        ...prev,
        { sender: "assistant", text: `No options available for ${parsed.origin} → ${parsed.destination} at the moment. Try adjusting your search or check back later.` },
      ]);
      return;
    }

    // Check if these are mock/demo results (they have 'mock-' prefix in id)
    const isDemo = quotes.some(q => q.id.startsWith('mock-'));
    
    setMessages((prev) => [
      ...prev,
      { 
        sender: "assistant", 
        text: isDemo 
          ? `🎯 Found ${quotes.length} sample options for ${parsed.origin} → ${parsed.destination}. These are demo prices for preview. Connect to live backend for real-time rates.`
          : `✅ Found ${quotes.length} live options for ${parsed.origin} → ${parsed.destination}. Review the suggestions and book when ready.`
      },
    ]);
  };

  const bookQuote = async (flight: AvailabilityUI) => {
    // Book using existing booking flow (no /chat/* calls).
    onBook(
      {
        flight_id: flight.id || flight.flight_id,
        airline_id: flight.airline_id,
        flight_number: flight.flight_number,
        available_kg: flight.available_kg,
      },
      Math.min(500, flight.available_kg)
    );
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 bg-white border border-gray-200 rounded-2xl shadow-sm">
        <div className="flex items-center gap-3 px-6 py-4 border-b border-gray-100">
          <div className="p-2 rounded-lg bg-blue-50 text-blue-600">
            <Bot size={18} />
          </div>
          <div>
            <div className="text-sm font-semibold text-[#1A1A1A]">AI Booking Copilot</div>
            <div className="text-xs text-gray-500">Plain-English requests. Live pricing & capacity.</div>
          </div>
        </div>

        <div className="h-[420px] overflow-y-auto px-6 py-4 space-y-3">
          {messages.map((msg, idx) => (
            <div key={idx} className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm whitespace-pre-line ${
                  msg.sender === "user"
                    ? "bg-[#1A1A1A] text-white rounded-br-sm"
                    : "bg-gray-50 text-[#1A1A1A] border border-gray-100 rounded-bl-sm"
                }`}
              >
                {msg.text}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <div className="w-4 h-4 border-2 border-gray-200 border-t-[#1A1A1A] rounded-full animate-spin" />
              Searching live options...
            </div>
          )}
        </div>

        <div className="px-6 pb-5 space-y-3 border-t border-gray-100">
          <div className="flex flex-wrap gap-2">
            {quickPrompts.map((prompt) => (
              <button
                key={prompt}
                onClick={() => sendMessage(prompt)}
                className="px-3 py-2 rounded-full text-xs font-medium bg-gray-50 text-gray-700 hover:bg-gray-100 border border-gray-200 transition-colors"
              >
                {prompt}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  sendMessage(input);
                }
              }}
              placeholder="e.g., book 1200kg from JFK to AMS on Friday"
              className="flex-1 px-4 py-3 bg-white border border-gray-200 rounded-xl text-[#1A1A1A] focus:outline-none focus:ring-2 focus:ring-[#1A1A1A]"
            />
            <button
              onClick={() => sendMessage(input)}
              disabled={loading}
              className="px-4 py-3 bg-[#1A1A1A] text-white rounded-xl hover:bg-black disabled:opacity-60 transition-colors flex items-center gap-2"
            >
              <Send size={16} />
              Send
            </button>
          </div>
          {lastAssistantMessage && (
            <div className="text-xs text-gray-500 flex items-center gap-2">
              <Sparkles size={14} className="text-amber-500" />
              {lastAssistantMessage.text.slice(0, 140)}...
            </div>
          )}
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-2xl shadow-sm h-full">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2">
          <DollarSign size={18} className="text-blue-600" />
          <div className="text-sm font-semibold text-[#1A1A1A]">Price & Capacity Suggestions</div>
        </div>
        <div className="p-6 space-y-4">
          <AnimatePresence>
            {results.length === 0 && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-sm text-gray-500 border border-dashed border-gray-200 rounded-xl p-4 bg-gray-50"
              >
                Ask me for a route, weight, or date and I'll populate options here.
              </motion.div>
            )}
          </AnimatePresence>

          {results.slice(0, 5).map((flight) => (
            <div key={flight.id} className="border border-gray-100 rounded-xl p-4 bg-gray-50 hover:bg-white transition-colors">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <div className="text-sm font-semibold text-[#1A1A1A]">{flight.airline_name}</div>
                  <div className="text-xs text-gray-500">{flight.origin} → {flight.destination}</div>
                </div>
                <div className="px-2 py-1 text-xs font-semibold rounded-full bg-emerald-50 text-emerald-700 border border-emerald-100">
                  ${flight.price_usd.toLocaleString()}
                </div>
              </div>
              <div className="flex items-center gap-3 text-xs text-gray-600 mb-3">
                <div className="flex items-center gap-1"><Plane size={14} /> {flight.flight_number}</div>
                <div className="flex items-center gap-1"><Package size={14} /> {flight.available_kg}kg</div>
                <div className="flex items-center gap-1"><Clock size={14} /> {flight.transit_time}h</div>
              </div>
              <button
                onClick={() => bookQuote(flight)}
                className="w-full py-2.5 rounded-lg bg-[#1A1A1A] text-white text-sm font-semibold hover:bg-black transition-colors"
              >
                Book this option
              </button>
            </div>
          ))}

          {results.length > 0 && (
            <div className="text-[11px] text-gray-500 flex items-center gap-2 bg-amber-50 border border-amber-100 rounded-lg px-3 py-2">
              <AlertCircle size={12} className="text-amber-500 flex-shrink-0" />
              <span>
                {results.some(r => r.id.startsWith('mock-')) 
                  ? "Demo mode: Sample pricing shown. Connect backend for live rates."
                  : "Pricing shown is estimated; final price confirmed on booking."}
              </span>
            </div>
          )}

          {approval?.required && (
            <div className="text-sm text-amber-700 bg-amber-50 border border-amber-100 rounded-xl px-4 py-3">
              Approval requested. Status: {approval.status || "pending"}. {approval.holdId ? `Hold ${approval.holdId} expires ${new Date(approval.expiresAt).toLocaleTimeString()}` : ""}
            </div>
          )}

          {fallback?.alternatives?.length > 0 && (
            <div className="space-y-3">
              <div className="text-sm font-semibold text-[#1A1A1A]">Pre-approved alternatives</div>
              {fallback.alternatives.map((flight: any) => (
                <div key={flight.id} className="p-4 rounded-xl border border-emerald-100 bg-emerald-50/60">
                  <div className="flex items-center justify-between mb-2">
                    <div className="text-sm font-semibold text-emerald-800">{flight.origin} → {flight.destination}</div>
                    <div className="text-xs font-semibold text-emerald-700 bg-white px-2 py-1 rounded-full border border-emerald-200">
                      ${flight.price_usd}
                    </div>
                  </div>
                  <div className="text-xs text-emerald-700 mb-2">{flight.airline_name} • {flight.flight_number}</div>
                  <button
                    onClick={() => bookQuote(flight)}
                    className="w-full py-2 rounded-lg bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 transition-colors"
                  >
                    Book pre-approved option
                  </button>
                </div>
              ))}
              <div className="text-[11px] text-emerald-800">{fallback.reason}</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};


