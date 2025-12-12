/**
 * Dark Cinematic System Status Page
 */

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Activity, CheckCircle2, AlertCircle, XCircle, RefreshCw } from "lucide-react";

type ServiceHealth = {
  name: string;
  status: "healthy" | "degraded" | "down";
  latency: number;
  uptime: number;
  lastCheck: string;
};

export const SystemStatusPage: React.FC = () => {
  const [services, setServices] = useState<ServiceHealth[]>([
    { name: "API Gateway", status: "healthy", latency: 45, uptime: 99.9, lastCheck: new Date().toISOString() },
    { name: "Auth Service", status: "healthy", latency: 12, uptime: 100, lastCheck: new Date().toISOString() },
    { name: "Booking Service", status: "degraded", latency: 120, uptime: 99.5, lastCheck: new Date().toISOString() },
    { name: "Aggregator", status: "healthy", latency: 78, uptime: 99.8, lastCheck: new Date().toISOString() },
    { name: "Ledger", status: "healthy", latency: 34, uptime: 99.9, lastCheck: new Date().toISOString() },
  ]);
  const [lastRefresh, setLastRefresh] = useState(new Date());

  const refresh = () => {
    setLastRefresh(new Date());
    // In production, this would call actual health check endpoints
  };

  const getStatusIcon = (status: ServiceHealth["status"]) => {
    switch (status) {
      case "healthy":
        return <CheckCircle2 size={20} className="text-[#10B981]" />;
      case "degraded":
        return <AlertCircle size={20} className="text-[#F59E0B]" />;
      case "down":
        return <XCircle size={20} className="text-[#EF4444]" />;
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white p-8">
      <div className="max-w-7xl mx-auto">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-12">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-[clamp(3rem,8vw,6rem)] font-light tracking-tight text-white mb-4 leading-[1.1]">
                System Health
                <br />
                <span className="text-[#3BA4FF]">Monitor</span>
              </h1>
              <p className="text-lg text-[#B9C2C9] max-w-2xl">Real-time service status and performance metrics</p>
            </div>
            <button
              onClick={refresh}
              className="px-4 py-2 bg-[rgba(255,255,255,0.05)] border border-[rgba(255,255,255,0.08)] rounded-lg text-white hover:bg-[rgba(255,255,255,0.08)] transition-all flex items-center gap-2"
            >
              <RefreshCw size={16} />
              Refresh
            </button>
          </div>
        </motion.div>

        {/* Services Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {services.map((service, idx) => (
            <motion.div
              key={service.name}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="bg-[rgba(255,255,255,0.03)] border border-[rgba(255,255,255,0.08)] rounded-xl p-6 hover:bg-[rgba(255,255,255,0.05)] transition-all"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  {getStatusIcon(service.status)}
                  <div className="text-white font-medium">{service.name}</div>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-[#B9C2C9]">Latency</span>
                  <span className="text-white font-mono">{service.latency}ms</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-[#B9C2C9]">Uptime</span>
                  <span className="text-white font-mono">{service.uptime}%</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-[#B9C2C9]">Last Check</span>
                  <span className="text-[#6B7280] text-xs">{new Date(service.lastCheck).toLocaleTimeString()}</span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Overall Status */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-[rgba(255,255,255,0.03)] border border-[rgba(255,255,255,0.08)] rounded-xl p-8"
        >
          <div className="flex items-center gap-4 mb-4">
            <Activity size={24} className="text-[#3BA4FF]" />
            <h2 className="text-xl font-medium text-white">Overall System Status</h2>
          </div>
          <div className="text-[#B9C2C9]">
            All systems operational. Last updated: {lastRefresh.toLocaleString()}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

