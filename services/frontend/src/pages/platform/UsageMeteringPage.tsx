import React from "react";
import { BarChart3, Activity, ArrowUpRight } from "lucide-react";

export const UsageMeteringPage: React.FC = () => {
  const usage = {
    requests: 12450,
    bookings: 320,
    overage: 12,
  };
  const topTenants = [
    { id: "demo-org", requests: 5400, bookings: 140 },
    { id: "acme", requests: 4200, bookings: 110 },
  ];

  return (
    <div className="min-h-screen bg-white pt-20 pb-12 px-6 text-[#1A1A1A]">
      <div className="max-w-6xl mx-auto space-y-8">
        <div>
          <h1 className="text-4xl font-semibold tracking-tight">Usage & Metering</h1>
          <p className="text-gray-500 mt-2">Requests, bookings, and overages (Demo Mode).</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-5 rounded-2xl border border-gray-200 bg-white shadow-sm">
            <div className="text-xs text-gray-500 mb-1">Requests</div>
            <div className="text-2xl font-bold text-[#1A1A1A]">{usage.requests.toLocaleString()}</div>
          </div>
          <div className="p-5 rounded-2xl border border-gray-200 bg-white shadow-sm">
            <div className="text-xs text-gray-500 mb-1">Bookings</div>
            <div className="text-2xl font-bold text-[#1A1A1A]">{usage.bookings}</div>
          </div>
          <div className="p-5 rounded-2xl border border-gray-200 bg-white shadow-sm">
            <div className="text-xs text-gray-500 mb-1">Overage</div>
            <div className="text-2xl font-bold text-[#1A1A1A]">{usage.overage}%</div>
          </div>
        </div>

        <div className="p-6 rounded-2xl border border-gray-200 bg-white shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <BarChart3 size={18} className="text-blue-600" />
            <div className="text-lg font-semibold">Top tenants</div>
          </div>
          <div className="space-y-3">
            {topTenants.map((t) => (
              <div key={t.id} className="p-4 rounded-xl border border-gray-100 bg-gray-50 flex items-center justify-between">
                <div>
                  <div className="font-semibold text-[#1A1A1A]">{t.id}</div>
                  <div className="text-xs text-gray-500">{t.requests} requests • {t.bookings} bookings</div>
                </div>
                <ArrowUpRight size={16} className="text-emerald-600" />
              </div>
            ))}
          </div>
        </div>

        <div className="p-5 rounded-2xl border border-dashed border-gray-300 bg-gray-50 text-gray-600 text-sm flex items-center gap-2">
          <Activity size={16} className="text-blue-600" />
          Metering is demo-only. Wire to billing/usage backend when ready.
        </div>
      </div>
    </div>
  );
};

