import React from "react";
import { Plug, Globe, RefreshCw } from "lucide-react";

const connectors = [
  { id: "ups", name: "UPS", status: "Connected", mode: "Live" },
  { id: "fdx", name: "FedEx", status: "Connected", mode: "Live" },
  { id: "dhl", name: "DHL", status: "Pending", mode: "Sandbox" },
];

const webhooks = [
  { id: "wh-1", url: "https://example.com/webhook", deliveries: 42, failures: 1, status: "Active" },
];

export const IntegrationHubPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-white pt-20 pb-12 px-6 text-[#1A1A1A]">
      <div className="max-w-7xl mx-auto space-y-8">
        <div>
          <h1 className="text-4xl font-semibold tracking-tight">Integration Hub</h1>
          <p className="text-gray-500 mt-2">Carriers, connectors, and webhooks (Demo Mode).</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="p-6 rounded-2xl border border-gray-200 bg-white shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <Plug size={18} className="text-blue-600" />
              <div className="text-lg font-semibold">Connectors</div>
            </div>
            <div className="space-y-3">
              {connectors.map((c) => (
                <div key={c.id} className="p-4 rounded-xl border border-gray-100 bg-gray-50 flex items-center justify-between">
                  <div>
                    <div className="font-semibold text-[#1A1A1A]">{c.name}</div>
                    <div className="text-xs text-gray-500">Mode: {c.mode}</div>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full border ${
                    c.status === "Connected"
                      ? "bg-emerald-50 text-emerald-700 border-emerald-100"
                      : "bg-amber-50 text-amber-700 border-amber-100"
                  }`}>
                    {c.status}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="p-6 rounded-2xl border border-gray-200 bg-white shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <Globe size={18} className="text-purple-600" />
              <div className="text-lg font-semibold">Webhooks</div>
            </div>
            <div className="space-y-3">
              {webhooks.map((w) => (
                <div key={w.id} className="p-4 rounded-xl border border-gray-100 bg-gray-50">
                  <div className="flex items-center justify-between">
                    <div className="font-semibold text-[#1A1A1A] text-sm truncate max-w-[260px]">{w.url}</div>
                    <span className="text-xs px-2 py-1 rounded-full border bg-emerald-50 text-emerald-700 border-emerald-100">
                      {w.status}
                    </span>
                  </div>
                  <div className="text-xs text-gray-600 mt-2">Last 24h: {w.deliveries} deliveries • {w.failures} failures</div>
                </div>
              ))}
            </div>
            <div className="flex items-center gap-2 text-xs text-gray-500 mt-3">
              <RefreshCw size={14} />
              Automatic retries with exponential backoff are enabled (demo).
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

