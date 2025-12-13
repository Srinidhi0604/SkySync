import React from "react";
import { Bell, Shield, Sliders, Users } from "lucide-react";

export const CarrierSettingsPage: React.FC = () => {
  return (
    <div className="min-h-screen pt-24 pb-12 px-6 bg-white text-[#1A1A1A]">
      <div className="max-w-7xl mx-auto space-y-6">
        <div>
          <h1 className="text-4xl md:text-5xl font-medium tracking-tight text-[#1A1A1A] mb-3">Carrier Settings</h1>
          <p className="text-lg text-gray-500">
            Preferences, routing, notifications, and policy display (read-only if backend write APIs are unavailable).
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <div className="p-2 rounded-lg bg-gray-100">
                <Sliders size={18} className="text-gray-600" />
              </div>
              <h2 className="text-lg font-bold text-[#1A1A1A]">Operational preferences</h2>
            </div>
            <div className="space-y-3 text-sm text-gray-600">
              <div className="flex items-center justify-between bg-gray-50 border border-gray-100 rounded-xl p-4">
                <span>SLA escalation window</span>
                <span className="font-semibold text-[#1A1A1A]">30m</span>
              </div>
              <div className="flex items-center justify-between bg-gray-50 border border-gray-100 rounded-xl p-4">
                <span>Default lane view</span>
                <span className="font-semibold text-[#1A1A1A]">Network</span>
              </div>
              <div className="text-xs text-gray-400">
                Editing is disabled unless a settings write API exists.
              </div>
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <div className="p-2 rounded-lg bg-blue-50">
                <Bell size={18} className="text-blue-600" />
              </div>
              <h2 className="text-lg font-bold text-[#1A1A1A]">Notifications</h2>
            </div>
            <div className="space-y-3 text-sm text-gray-600">
              <div className="flex items-center justify-between bg-gray-50 border border-gray-100 rounded-xl p-4">
                <span>Approval queue alerts</span>
                <span className="font-semibold text-[#1A1A1A]">Enabled</span>
              </div>
              <div className="flex items-center justify-between bg-gray-50 border border-gray-100 rounded-xl p-4">
                <span>Capacity low watermark</span>
                <span className="font-semibold text-[#1A1A1A]">Enabled</span>
              </div>
              <div className="text-xs text-gray-400">Read-only safe defaults.</div>
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <div className="p-2 rounded-lg bg-emerald-50">
                <Users size={18} className="text-emerald-600" />
              </div>
              <h2 className="text-lg font-bold text-[#1A1A1A]">Users & roles</h2>
            </div>
            <div className="bg-gray-50 border border-gray-100 rounded-xl p-4 text-sm text-gray-600">
              Managed by your identity provider / Auth service. This panel is a view-only placeholder.
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <div className="p-2 rounded-lg bg-amber-50">
                <Shield size={18} className="text-amber-600" />
              </div>
              <h2 className="text-lg font-bold text-[#1A1A1A]">Policy</h2>
            </div>
            <div className="space-y-3">
              <div className="bg-gray-50 border border-gray-100 rounded-xl p-4">
                <div className="text-xs text-gray-500 uppercase tracking-wider font-semibold mb-1">RBAC</div>
                <div className="text-sm text-gray-700">Carrier users see only carrier pages; forwarder marketplace pages are hidden.</div>
              </div>
              <div className="text-xs text-gray-400">No backend changes required.</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};


