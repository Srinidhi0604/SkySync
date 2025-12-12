/**
 * Dark Cinematic Settings Page
 */

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Settings, User, Bell, Shield, ToggleLeft, ToggleRight } from "lucide-react";
import { FEATURE_FLAG_NEW_UI } from "../../services/api-cinematic";

export const SettingsPage: React.FC = () => {
  const [newUIEnabled, setNewUIEnabled] = useState(FEATURE_FLAG_NEW_UI);

  const toggleNewUI = () => {
    const newValue = !newUIEnabled;
    setNewUIEnabled(newValue);
    localStorage.setItem("FEATURE_FLAG_NEW_UI", String(newValue));
    if (newValue) {
      alert("New UI enabled! Page will reload.");
      window.location.reload();
    } else {
      alert("New UI disabled! Page will reload.");
      window.location.reload();
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white p-8">
      <div className="max-w-4xl mx-auto">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-12">
          <h1 className="text-[clamp(3rem,8vw,6rem)] font-light tracking-tight text-white mb-4 leading-[1.1]">
            System
            <br />
            <span className="text-[#3BA4FF]">Settings</span>
          </h1>
          <p className="text-lg text-[#B9C2C9] max-w-2xl">Configure your preferences and system options</p>
        </motion.div>

        {/* Settings Sections */}
        <div className="space-y-6">
          {/* Feature Flags */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-[rgba(255,255,255,0.03)] border border-[rgba(255,255,255,0.08)] rounded-xl p-8"
          >
            <div className="flex items-center gap-3 mb-6">
              <Settings size={24} className="text-[#3BA4FF]" />
              <h2 className="text-xl font-medium text-white">Feature Flags</h2>
            </div>
            <div className="flex items-center justify-between py-4 border-b border-[rgba(255,255,255,0.08)]">
              <div>
                <div className="text-white font-medium mb-1">Dark Cinematic UI</div>
                <div className="text-sm text-[#B9C2C9]">Enable the new dark cinematic user interface</div>
              </div>
              <button onClick={toggleNewUI} className="text-[#3BA4FF]">
                {newUIEnabled ? <ToggleRight size={32} /> : <ToggleLeft size={32} />}
              </button>
            </div>
          </motion.div>

          {/* Profile */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-[rgba(255,255,255,0.03)] border border-[rgba(255,255,255,0.08)] rounded-xl p-8"
          >
            <div className="flex items-center gap-3 mb-6">
              <User size={24} className="text-[#3BA4FF]" />
              <h2 className="text-xl font-medium text-white">Profile</h2>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-[#B9C2C9] mb-2">Email</label>
                <input
                  type="email"
                  className="w-full px-4 py-3 bg-[rgba(255,255,255,0.05)] border border-[rgba(255,255,255,0.08)] rounded-lg text-white focus:outline-none focus:border-[#3BA4FF]"
                  defaultValue="user@example.com"
                />
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

