import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LogIn, X, AlertCircle, Truck, Plane, Shield, Sparkles, ArrowRight, Globe, Zap, BarChart3 } from 'lucide-react';

type UserRole = "forwarder" | "carrier" | "admin";

const Header: React.FC<{ onLoginClick: () => void }> = ({ onLoginClick }) => {
  return (
    <header className="w-full py-4 px-6 md:px-12 flex items-center justify-between max-w-[1440px] mx-auto bg-white/80 backdrop-blur-xl fixed top-0 left-0 right-0 z-50 border-b border-gray-100">
      {/* Logo Section */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-blue-200">
           {/* @ts-ignore */}
           <iconify-icon icon="solar:box-minimalistic-linear" width="22"></iconify-icon>
        </div>
        <span className="font-bold text-xl tracking-tight leading-none text-[#1A1A1A]">SkySync</span>
      </div>

      {/* Center Navigation */}
      <nav className="hidden md:flex items-center gap-8">
        {['Products', 'Solutions', 'Pricing', 'About'].map((item) => (
          <button key={item} className="text-sm font-medium text-gray-600 hover:text-[#1A1A1A] transition-colors">
            {item}
          </button>
        ))}
      </nav>

      {/* Right Section */}
      <div className="flex items-center gap-3">
        <button 
          onClick={onLoginClick}
          className="hidden sm:flex px-5 py-2.5 text-sm font-medium text-gray-700 hover:text-[#1A1A1A] transition-colors"
        >
          Sign In
        </button>
        <button 
          onClick={onLoginClick}
          className="px-5 py-2.5 bg-[#1A1A1A] text-white rounded-full text-sm font-medium hover:bg-black transition-all duration-300 flex items-center gap-2 shadow-lg shadow-gray-200 hover:shadow-xl hover:scale-105"
        >
          <span>Get Started</span>
          <ArrowRight size={16} />
        </button>
      </div>
    </header>
  );
};

const Hero: React.FC<{ onLoginClick: () => void }> = ({ onLoginClick }) => {
  return (
    <section className="relative min-h-screen flex flex-col items-center justify-center w-full max-w-[1440px] mx-auto px-6 md:px-12 pt-24 pb-12 overflow-visible bg-gradient-to-b from-white via-blue-50/30 to-white">
      
      {/* Floating decorative elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div 
          animate={{ y: [0, -20, 0], rotate: [0, 5, 0] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-32 left-[10%] w-20 h-20 bg-blue-100 rounded-2xl opacity-60"
        />
        <motion.div 
          animate={{ y: [0, 20, 0], rotate: [0, -5, 0] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-48 right-[15%] w-16 h-16 bg-indigo-100 rounded-xl opacity-50"
        />
        <motion.div 
          animate={{ y: [0, 15, 0] }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
          className="absolute bottom-40 left-[20%] w-12 h-12 bg-emerald-100 rounded-full opacity-40"
        />
      </div>
      
      {/* Badge */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-100 rounded-full mb-8"
      >
        <Sparkles size={16} className="text-blue-600" />
        <span className="text-sm font-medium text-blue-700">AI-Powered Cargo Intelligence</span>
      </motion.div>

      {/* Main Headline */}
      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="text-center max-w-4xl mb-8"
      >
        <h1 className="text-5xl md:text-7xl lg:text-8xl font-bold tracking-tight text-[#1A1A1A] leading-[1.05]">
          The Future of
          <span className="block bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent">
            Air Cargo
          </span>
        </h1>
      </motion.div>

      {/* Subheadline */}
      <motion.p 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="text-lg md:text-xl text-gray-600 max-w-2xl text-center mb-10 leading-relaxed"
      >
        Book cargo capacity in seconds with AI. Compare rates from <span className="font-semibold text-[#1A1A1A]">500+ airlines</span>, 
        track shipments in real-time, and save up to <span className="font-semibold text-[#1A1A1A]">85%</span> on shipping costs.
      </motion.p>

      {/* CTA Buttons */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="flex flex-col sm:flex-row items-center gap-4 mb-16"
      >
        <button 
          onClick={onLoginClick}
          className="group flex items-center gap-3 bg-[#1A1A1A] text-white px-8 py-4 rounded-full font-semibold hover:bg-black hover:scale-105 transition-all duration-300 shadow-xl shadow-gray-300/50"
        >
          <span>Start Shipping Free</span>
          <div className="bg-white/20 rounded-full p-1 group-hover:bg-white/30 transition-colors">
            <ArrowRight size={18} />
          </div>
        </button>
        <button className="flex items-center gap-2 px-6 py-4 text-gray-700 font-medium hover:text-[#1A1A1A] transition-colors">
          <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
            {/* @ts-ignore */}
            <iconify-icon icon="solar:play-bold" width="16"></iconify-icon>
          </div>
          <span>Watch Demo</span>
        </button>
      </motion.div>

      {/* Stats */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-12 mb-16"
      >
        {[
          { value: "200K+", label: "Active Merchants" },
          { value: "500+", label: "Partner Airlines" },
          { value: "$2B+", label: "Cargo Booked" },
          { value: "99.9%", label: "Uptime SLA" },
        ].map((stat, i) => (
          <div key={i} className="text-center">
            <div className="text-3xl md:text-4xl font-bold text-[#1A1A1A] mb-1">{stat.value}</div>
            <div className="text-sm text-gray-500">{stat.label}</div>
          </div>
        ))}
      </motion.div>

      {/* Dashboard Preview */}
      <motion.div 
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6, duration: 0.6 }}
        className="relative w-full max-w-5xl"
      >
        <div className="absolute inset-0 bg-gradient-to-t from-white via-transparent to-transparent z-10 pointer-events-none" />
        <div className="relative rounded-2xl overflow-hidden shadow-2xl shadow-gray-300/50 border border-gray-200 bg-white">
          <div className="bg-gray-50 px-4 py-3 border-b border-gray-100 flex items-center gap-2">
            <div className="flex gap-1.5">
              <div className="w-3 h-3 rounded-full bg-red-400" />
              <div className="w-3 h-3 rounded-full bg-yellow-400" />
              <div className="w-3 h-3 rounded-full bg-green-400" />
            </div>
            <div className="flex-1 flex justify-center">
              <div className="px-4 py-1 bg-white rounded-md text-xs text-gray-500 border border-gray-200">
                app.skysync.io
              </div>
            </div>
          </div>
          <img 
            src="https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=1920&q=80"
            alt="Modern logistics dashboard"
            className="w-full aspect-[16/9] object-cover"
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).src = 'https://images.unsplash.com/photo-1494412574643-ff11b0a5c1c3?auto=format&fit=crop&w=1920&q=80';
            }}
          />
        </div>
      </motion.div>

    </section>
  );
};

// --- ROLE SELECTOR ---
const ROLE_CONFIG: { role: UserRole; label: string; icon: typeof Truck; description: string; color: string }[] = [
  { role: "forwarder", label: "Forwarder", icon: Truck, description: "Book cargo capacity", color: "blue" },
  { role: "carrier", label: "Carrier", icon: Plane, description: "Manage airline capacity", color: "emerald" },
  { role: "admin", label: "Admin", icon: Shield, description: "Full platform access", color: "purple" },
];

// --- LOGIN MODAL ---
const LoginModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onLogin: (email: string, password: string, role: UserRole) => void;
  error: string;
  loading: boolean;
}> = ({ isOpen, onClose, onLogin, error, loading }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("password");
  const [selectedRole, setSelectedRole] = useState<UserRole>("forwarder");

  // Update email when role changes
  const handleRoleSelect = (role: UserRole) => {
    setSelectedRole(role);
    if (role === "admin") setEmail("platform_admin@example.com");
    else if (role === "carrier") setEmail("airline_admin@example.com");
    else setEmail("forwarder@example.com");
  };

  // Set default email on mount
  React.useEffect(() => {
    if (!email) setEmail("forwarder@example.com");
  }, []);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[60] flex items-center justify-center bg-black/20 backdrop-blur-sm p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-lg bg-white rounded-3xl p-8 shadow-2xl"
        >
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-blue-200">
                {/* @ts-ignore */}
                <iconify-icon icon="solar:box-minimalistic-linear" width="24"></iconify-icon>
              </div>
              <div>
                <h2 className="text-xl font-bold text-[#1A1A1A]">Welcome to SkySync</h2>
                <p className="text-xs text-gray-500">Select your role to continue</p>
              </div>
            </div>
            <button onClick={onClose} className="p-2 text-gray-400 hover:text-[#1A1A1A] transition-colors">
              <X size={20} />
            </button>
          </div>

          {/* Role Selector */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-3">Select your role</label>
            <div className="grid grid-cols-3 gap-3">
              {ROLE_CONFIG.map(({ role, label, icon: Icon, description, color }) => (
                <button
                  key={role}
                  type="button"
                  onClick={() => handleRoleSelect(role)}
                  className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all duration-200 ${
                    selectedRole === role
                      ? color === "blue"
                        ? "border-blue-500 bg-blue-50 text-blue-700"
                        : color === "emerald"
                        ? "border-emerald-500 bg-emerald-50 text-emerald-700"
                        : "border-purple-500 bg-purple-50 text-purple-700"
                      : "border-gray-200 hover:border-gray-300 text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  <Icon size={24} />
                  <span className="font-semibold text-sm">{label}</span>
                  <span className="text-[10px] text-center opacity-70">{description}</span>
                </button>
              ))}
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              onLogin(email, password, selectedRole);
            }}
            className="space-y-4"
          >
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-[#1A1A1A] placeholder-gray-400 focus:outline-none focus:border-[#1A1A1A] focus:ring-1 focus:ring-[#1A1A1A] transition-colors"
                placeholder="you@example.com"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-[#1A1A1A] placeholder-gray-400 focus:outline-none focus:border-[#1A1A1A] focus:ring-1 focus:ring-[#1A1A1A] transition-colors"
                placeholder="••••••••"
              />
            </div>
            {error && (
              <div className="flex items-center gap-2 text-red-600 bg-red-50 p-3 rounded-lg text-sm">
                <AlertCircle size={14} />
                {error}
              </div>
            )}
            <button
              type="submit"
              disabled={loading}
              className={`w-full py-3.5 font-medium rounded-xl disabled:opacity-50 transition-colors flex items-center justify-center gap-2 shadow-lg ${
                selectedRole === "admin"
                  ? "bg-purple-600 hover:bg-purple-700 text-white shadow-purple-200"
                  : selectedRole === "carrier"
                  ? "bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-200"
                  : "bg-blue-600 hover:bg-blue-700 text-white shadow-blue-200"
              }`}
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Signing in as {selectedRole}...
                </>
              ) : (
                <>
                  <LogIn size={18} />
                  Sign in as {selectedRole.charAt(0).toUpperCase() + selectedRole.slice(1)}
                </>
              )}
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-gray-100">
            <p className="text-xs text-gray-500 text-center mb-2">Test credentials (password: <code className="bg-gray-100 px-1 rounded">password</code>)</p>
            <div className="flex flex-wrap gap-2 justify-center text-[10px]">
              <span className="px-2 py-1 bg-blue-50 text-blue-700 rounded-full">forwarder@example.com</span>
              <span className="px-2 py-1 bg-emerald-50 text-emerald-700 rounded-full">airline_admin@example.com</span>
              <span className="px-2 py-1 bg-purple-50 text-purple-700 rounded-full">platform_admin@example.com</span>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

// Feature Card Component
const FeatureCard: React.FC<{ 
  icon: React.ReactNode; 
  title: string; 
  description: string;
  gradient: string;
}> = ({ icon, title, description, gradient }) => (
  <motion.div 
    whileHover={{ y: -5, scale: 1.02 }}
    className="group relative p-8 bg-white rounded-2xl border border-gray-100 hover:border-gray-200 hover:shadow-xl transition-all duration-300"
  >
    <div className={`w-14 h-14 rounded-xl ${gradient} flex items-center justify-center text-white mb-6 shadow-lg group-hover:scale-110 transition-transform`}>
      {icon}
    </div>
    <h3 className="text-xl font-bold text-[#1A1A1A] mb-3">{title}</h3>
    <p className="text-gray-600 leading-relaxed">{description}</p>
  </motion.div>
);

export const LandingPage: React.FC<{
  onLogin: (email: string, password: string, role: UserRole) => void;
  loginError: string;
  loginLoading: boolean;
}> = ({ onLogin, loginError, loginLoading }) => {
  const [isLoginOpen, setIsLoginOpen] = useState(false);

  return (
    <div className="min-h-screen bg-white text-[#1A1A1A] font-sans">
      <Header onLoginClick={() => setIsLoginOpen(true)} />
      <Hero onLoginClick={() => setIsLoginOpen(true)} />
      
      {/* Features Section */}
      <section className="max-w-[1440px] mx-auto px-6 md:px-12 py-24">
        <div className="text-center mb-16">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-50 border border-emerald-100 rounded-full mb-6"
          >
            <Zap size={16} className="text-emerald-600" />
            <span className="text-sm font-medium text-emerald-700">Powerful Features</span>
          </motion.div>
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-4xl md:text-5xl font-bold text-[#1A1A1A] mb-4"
          >
            Everything you need to ship smarter
          </motion.h2>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-lg text-gray-600 max-w-2xl mx-auto"
          >
            From instant rate comparison to AI-powered booking, we've built the tools that modern logistics teams need.
          </motion.p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          <FeatureCard 
            icon={<Sparkles size={24} />}
            title="AI Booking Copilot"
            description="Describe your shipment in plain English. Our AI finds the best rates and books automatically."
            gradient="bg-gradient-to-br from-blue-500 to-indigo-600"
          />
          <FeatureCard 
            icon={<Globe size={24} />}
            title="Global Network"
            description="Access 500+ airlines and carriers worldwide with real-time capacity and pricing."
            gradient="bg-gradient-to-br from-emerald-500 to-teal-600"
          />
          <FeatureCard 
            icon={<BarChart3 size={24} />}
            title="Smart Analytics"
            description="Track performance, identify savings opportunities, and optimize your supply chain."
            gradient="bg-gradient-to-br from-purple-500 to-pink-600"
          />
          <FeatureCard 
            icon={<Zap size={24} />}
            title="Instant Quotes"
            description="Get real-time pricing from multiple carriers in seconds, not hours."
            gradient="bg-gradient-to-br from-amber-500 to-orange-600"
          />
          <FeatureCard 
            icon={<Shield size={24} />}
            title="Enterprise Security"
            description="SOC 2 Type II certified with end-to-end encryption and role-based access."
            gradient="bg-gradient-to-br from-slate-600 to-gray-800"
          />
          <FeatureCard 
            icon={<Truck size={24} />}
            title="Live Tracking"
            description="Real-time visibility into every shipment with proactive alerts and updates."
            gradient="bg-gradient-to-br from-cyan-500 to-blue-600"
          />
        </div>
      </section>

      {/* CTA Section */}
      <section className="max-w-[1440px] mx-auto px-6 md:px-12 py-24">
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#1A1A1A] to-gray-900 p-12 md:p-16 text-center"
        >
          <div className="absolute inset-0 opacity-30">
            <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-500 rounded-full blur-3xl" />
            <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-500 rounded-full blur-3xl" />
          </div>
          <div className="relative z-10">
            <h2 className="text-3xl md:text-5xl font-bold text-white mb-6">
              Ready to transform your logistics?
            </h2>
            <p className="text-lg text-gray-300 max-w-2xl mx-auto mb-10">
              Join 200,000+ merchants who trust SkySync for their cargo needs. Start shipping smarter today.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <button 
                onClick={() => setIsLoginOpen(true)}
                className="flex items-center gap-2 px-8 py-4 bg-white text-[#1A1A1A] rounded-full font-semibold hover:bg-gray-100 transition-colors shadow-xl"
              >
                <span>Get Started Free</span>
                <ArrowRight size={18} />
              </button>
              <button className="flex items-center gap-2 px-8 py-4 text-white font-medium hover:text-gray-200 transition-colors">
                <span>Talk to Sales</span>
              </button>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 py-12 px-6 md:px-12">
        <div className="max-w-[1440px] mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center text-white">
              {/* @ts-ignore */}
              <iconify-icon icon="solar:box-minimalistic-linear" width="18"></iconify-icon>
            </div>
            <span className="font-bold text-lg text-[#1A1A1A]">SkySync</span>
          </div>
          <div className="text-sm text-gray-500">
            © 2024 SkySync. All rights reserved.
          </div>
        </div>
      </footer>

      <LoginModal 
        isOpen={isLoginOpen} 
        onClose={() => setIsLoginOpen(false)} 
        onLogin={onLogin}
        error={loginError}
        loading={loginLoading}
      />
    </div>
  );
};

