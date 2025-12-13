import React from "react";
import { Sparkles, TrendingUp, Radar } from "lucide-react";

const lanes = [
  { lane: "BLR → LHR", rate: "$1.38/kg", transit: "3.2d", change: "+2.1%" },
  { lane: "SIN → FRA", rate: "$2.04/kg", transit: "4.8d", change: "-0.4%" },
  { lane: "HKG → JFK", rate: "$1.75/kg", transit: "4.1d", change: "+1.3%" },
];

export const IntelligencePage: React.FC = () => {
  return (
    <div className="min-h-screen bg-white pt-20 pb-12 px-6 text-[#1A1A1A]">
      <div className="max-w-6xl mx-auto space-y-8">
        <div>
          <h1 className="text-4xl font-semibold tracking-tight">Intelligence</h1>
          <p className="text-gray-500 mt-2">Forecasts, price bands, anomaly alerts (Demo Mode).</p>
        </div>

        <div className="p-6 rounded-2xl border border-gray-200 bg-white shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <Sparkles size={18} className="text-amber-500" />
            <div className="text-lg font-semibold">Lane insights</div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {lanes.map((lane) => (
              <div key={lane.lane} className="p-4 rounded-xl border border-gray-100 bg-gray-50">
                <div className="text-sm font-semibold text-[#1A1A1A]">{lane.lane}</div>
                <div className="text-xs text-gray-500">Transit {lane.transit}</div>
                <div className="text-lg font-bold text-[#1A1A1A] mt-2">{lane.rate}</div>
                <div className={`text-xs font-semibold ${lane.change.startsWith('-') ? 'text-red-600' : 'text-emerald-600'}`}>
                  {lane.change}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="p-5 rounded-2xl border border-dashed border-gray-300 bg-gray-50 text-gray-600 text-sm flex items-center gap-2">
          <Radar size={16} className="text-purple-600" />
          Forecasts and anomaly detection are demo-only. Connect real data when ready.
        </div>
      </div>
    </div>
  );
};

