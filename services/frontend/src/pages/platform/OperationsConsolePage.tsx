import React from "react";
import { Activity, AlertCircle, Server, Clock3 } from "lucide-react";

export const OperationsConsolePage: React.FC = () => {
  const incidents = [
    { id: "inc-1", title: "Degraded booking latency", severity: "medium", since: "15m" },
  ];
  const services = [
    { name: "Gateway", status: "healthy", p99: 180 },
    { name: "Aggregator", status: "degraded", p99: 420 },
    { name: "Booking", status: "healthy", p99: 210 },
  ];
  const deployments = [
    { service: "Gateway", version: "1.12.3", time: "2025-12-13 00:00 UTC" },
  ];

  return (
    <div className="min-h-screen bg-white pt-20 pb-12 px-6 text-[#1A1A1A]">
      <div className="max-w-7xl mx-auto space-y-8">
        <div>
          <h1 className="text-4xl font-semibold tracking-tight">Operations Console</h1>
          <p className="text-gray-500 mt-2">Live service health, incidents, and deploys (Demo Mode).</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-5 rounded-2xl border border-gray-200 bg-white shadow-sm">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#1A1A1A] mb-3">
              <AlertCircle size={16} className="text-amber-500" /> Incidents
            </div>
            {incidents.map((inc) => (
              <div key={inc.id} className="p-3 rounded-xl bg-amber-50 border border-amber-100 text-amber-800">
                <div className="text-sm font-semibold">{inc.title}</div>
                <div className="text-xs">Severity: {inc.severity} • Since {inc.since}</div>
              </div>
            ))}
          </div>

          <div className="p-5 rounded-2xl border border-gray-200 bg-white shadow-sm md:col-span-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#1A1A1A] mb-3">
              <Activity size={16} className="text-blue-600" /> Service health
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {services.map((svc) => (
                <div key={svc.name} className="p-4 rounded-xl border border-gray-100 bg-gray-50">
                  <div className="flex items-center justify-between mb-2">
                    <div className="font-semibold text-[#1A1A1A]">{svc.name}</div>
                    <span className={`text-xs px-2 py-1 rounded-full border ${
                      svc.status === "healthy"
                        ? "bg-emerald-50 text-emerald-700 border-emerald-100"
                        : "bg-amber-50 text-amber-700 border-amber-100"
                    }`}>
                      {svc.status}
                    </span>
                  </div>
                  <div className="text-xs text-gray-600">p99 latency {svc.p99} ms</div>
                </div>
              ))}
            </div>
          </div>

          <div className="p-5 rounded-2xl border border-gray-200 bg-white shadow-sm">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#1A1A1A] mb-3">
              <Server size={16} className="text-purple-600" /> Deploys
            </div>
            {deployments.map((d) => (
              <div key={d.service} className="p-3 rounded-xl bg-gray-50 border border-gray-100">
                <div className="text-sm font-semibold text-[#1A1A1A]">{d.service}</div>
                <div className="text-xs text-gray-600">v{d.version}</div>
                <div className="text-xs text-gray-500 mt-1">Deployed {d.time}</div>
              </div>
            ))}
          </div>

          <div className="p-5 rounded-2xl border border-gray-200 bg-white shadow-sm">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#1A1A1A] mb-3">
              <Clock3 size={16} className="text-gray-500" /> SLAs
            </div>
            <div className="space-y-2 text-sm text-gray-700">
              <div>Gateway: 99.9% / 250ms p99</div>
              <div>Aggregator: 99.5% / 450ms p99</div>
              <div>Booking: 99.9% / 300ms p99</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

