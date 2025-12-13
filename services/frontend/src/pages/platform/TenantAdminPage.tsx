import React from "react";
import { Shield, Key, Users, Globe2 } from "lucide-react";

export const TenantAdminPage: React.FC = () => {
  const roles = [
    { name: "Admin", permissions: "All", users: 3 },
    { name: "Carrier Ops", permissions: "Ops + booking", users: 5 },
    { name: "Broker", permissions: "Booking + tracking", users: 12 },
    { name: "Approver", permissions: "Approve > $2/kg or > 1200kg", users: 2 },
  ];

  return (
    <div className="min-h-screen bg-white pt-20 pb-12 px-6 text-[#1A1A1A]">
      <div className="max-w-7xl mx-auto space-y-8">
        <div>
          <h1 className="text-4xl font-semibold tracking-tight">Tenant Admin</h1>
          <p className="text-gray-500 mt-2">Org settings, roles, and API keys (Demo Mode).</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-6 rounded-2xl border border-gray-200 bg-white shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <Users size={18} className="text-blue-600" />
              <div className="text-lg font-semibold">Roles</div>
            </div>
            <div className="space-y-3">
              {roles.map((r) => (
                <div key={r.name} className="p-4 rounded-xl border border-gray-100 bg-gray-50 flex items-center justify-between">
                  <div>
                    <div className="font-semibold text-[#1A1A1A]">{r.name}</div>
                    <div className="text-xs text-gray-500">{r.permissions}</div>
                  </div>
                  <div className="text-xs text-gray-600">{r.users} users</div>
                </div>
              ))}
            </div>
          </div>

          <div className="p-6 rounded-2xl border border-gray-200 bg-white shadow-sm space-y-4">
            <div className="flex items-center gap-2">
              <Key size={18} className="text-purple-600" />
              <div className="text-lg font-semibold">API Keys</div>
            </div>
            <div className="p-4 rounded-xl border border-gray-100 bg-gray-50">
              <div className="text-sm font-semibold text-[#1A1A1A]">demo-api-key-123...</div>
              <div className="text-xs text-gray-500 mt-1">Scope: bookings:write, webhooks:read</div>
            </div>
            <div className="flex items-center gap-2 text-xs text-gray-500">
              <Shield size={14} />
              Rotation every 90 days (demo).
            </div>
          </div>

          <div className="p-6 rounded-2xl border border-gray-200 bg-white shadow-sm">
            <div className="flex items-center gap-2 mb-3">
              <Globe2 size={18} className="text-emerald-600" />
              <div className="text-lg font-semibold">IP Allowlist</div>
            </div>
            <div className="text-sm text-gray-600">192.168.0.0/16 • 10.0.0.0/8</div>
            <div className="text-xs text-gray-500 mt-2">SCIM / SSO placeholders shown for demo.</div>
          </div>
        </div>
      </div>
    </div>
  );
};

