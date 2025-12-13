import React from "react";
import { Activity, Globe, Plug, Shield } from "lucide-react";

export const CarrierIntegrationsPage: React.FC = () => {
  return (
    <div className="min-h-screen pt-24 pb-12 px-6 bg-white text-[#1A1A1A]">
      <div className="max-w-7xl mx-auto space-y-6">
        <div>
          <h1 className="text-4xl md:text-5xl font-medium tracking-tight text-[#1A1A1A] mb-3">Carrier Integrations</h1>
          <p className="text-lg text-gray-500">
            Connect your airline systems to SkySync (read-only if backend write APIs are unavailable).
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { title: "Capacity feed", desc: "Sync schedules and allotments", icon: Plug },
            { title: "Webhooks", desc: "Push booking events to your OMS", icon: Globe },
            { title: "Security", desc: "Keys, signing, and allowlists", icon: Shield },
          ].map((c) => (
            <div key={c.title} className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
              <div className="p-2 rounded-lg bg-blue-50 inline-flex mb-3">
                <c.icon size={18} className="text-blue-600" />
              </div>
              <div className="text-lg font-bold text-[#1A1A1A]">{c.title}</div>
              <div className="text-sm text-gray-500 mt-1">{c.desc}</div>
              <div className="mt-4 text-xs text-gray-400">
                Editing is disabled unless a backend integration management API exists.
              </div>
            </div>
          ))}
        </div>

        <div className="bg-gray-50 border border-gray-100 rounded-2xl p-10 text-center">
          <Activity size={40} className="text-gray-300 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-[#1A1A1A] mb-2">No integrations configured</h2>
          <p className="text-gray-500 max-w-xl mx-auto">
            This is a safe, read-only view. In production, it would be powered by your Integration Service or a connector catalog API.
          </p>
        </div>
      </div>
    </div>
  );
};


