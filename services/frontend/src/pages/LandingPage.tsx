import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LogIn, X, AlertCircle, Truck, Plane, Shield } from 'lucide-react';

type UserRole = "forwarder" | "carrier" | "admin";

const Header: React.FC<{ onLoginClick: () => void }> = ({ onLoginClick }) => {
  return (
    <header className="w-full py-6 px-6 md:px-12 flex items-center justify-between max-w-[1440px] mx-auto bg-white relative z-50">
      {/* Logo Section */}
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 bg-[#1A1A1A] rounded-lg flex items-center justify-center text-white">
           {/* @ts-ignore */}
           <iconify-icon icon="solar:box-minimalistic-linear" width="20"></iconify-icon>
        </div>
        <span className="font-bold text-xl tracking-tight leading-none pt-0.5 text-[#1A1A1A]">CargoShare</span>
      </div>

      {/* Center Mobile Menu Toggle */}
      <div className="hidden md:flex items-center justify-center">
         <button className="p-3 bg-gray-100 rounded-full hover:bg-gray-200 transition-colors flex items-center justify-center text-[#1A1A1A]">
            {/* @ts-ignore */}
            <iconify-icon icon="solar:hamburger-menu-linear" width="24"></iconify-icon>
         </button>
      </div>

      {/* Right Contact Section */}
      <div className="flex items-center gap-4 md:gap-6">
        <a href="tel:+15551234567" className="hidden lg:flex items-center gap-2 text-sm font-medium text-gray-700 hover:text-black transition-colors">
          {/* @ts-ignore */}
          <iconify-icon icon="solar:phone-calling-linear" width="18"></iconify-icon>
          <span>+1 987 654 3210</span>
        </a>
        <button 
          onClick={onLoginClick}
          className="px-6 py-2.5 bg-[#1A1A1A] text-white rounded-full text-sm font-medium hover:bg-black/90 transition-all duration-300 flex items-center justify-center shadow-lg shadow-gray-200"
        >
          <span className="leading-none pt-0.5">Sign In</span>
        </button>
      </div>
    </header>
  );
};

const Hero: React.FC<{ onLoginClick: () => void }> = ({ onLoginClick }) => {
  return (
    <section className="relative flex flex-col items-center w-full max-w-[1440px] mx-auto px-6 md:px-12 pt-12 md:pt-20 pb-0 overflow-visible bg-white">
      
      {/* Main Headline Area */}
      <div className="w-full flex flex-col md:flex-row md:items-end justify-between relative z-20 mb-12">
        
        {/* Left Headline */}
        <div className="md:w-3/5 flex flex-col max-w-2xl">
          <h1 className="text-5xl md:text-7xl lg:text-8xl leading-[0.95] tracking-tight text-[#1A1A1A]">
            <span className="block font-bold">Seamless</span>
            <span className="block font-bold">Cargo <span className="font-serif italic font-normal ml-2">Control</span></span>
          </h1>
        </div>

        {/* Right Info Box */}
        <div className="md:w-2/5 mt-8 md:mt-0 flex flex-col items-start md:pl-12 relative pb-2 max-w-md">
           {/* Decorative curved line SVG background */}
           <svg 
             className="absolute -top-16 -left-16 w-[300px] h-[300px] text-gray-200 pointer-events-none hidden md:block opacity-60 z-0"
             viewBox="0 0 300 300" 
             fill="none" 
             xmlns="http://www.w3.org/2000/svg"
           >
             <path d="M150 0C67.1573 0 0 67.1573 0 150" stroke="currentColor" strokeWidth="1" />
           </svg>
            
           {/* Red sparkle accent */}
           <div className="absolute -left-8 top-12 text-red-500 animate-pulse z-10">
             {/* @ts-ignore */}
             <iconify-icon icon="solar:star-linear" width="32"></iconify-icon>
           </div>

           <p className="text-lg md:text-xl text-gray-600 leading-relaxed max-w-sm mb-8 relative z-10">
             Ship confidently with up to <span className="font-bold text-black">85% savings</span> from top carriers. Join <span className="font-bold text-black">200,000+</span> merchants saving time and money.
           </p>

           <button 
             onClick={onLoginClick}
             className="group relative z-10 flex items-center gap-3 bg-[#1A1A1A] text-white pl-6 pr-4 py-4 rounded-full font-medium hover:bg-black hover:scale-105 transition-all duration-300 shadow-xl shadow-gray-200"
           >
             <span className="leading-none pb-0.5">Get Started</span>
             <div className="bg-white/20 rounded-full p-1 group-hover:bg-white/30 transition-colors flex items-center justify-center">
               {/* @ts-ignore */}
               <iconify-icon icon="solar:arrow-right-linear" width="18"></iconify-icon>
             </div>
           </button>
        </div>
      </div>

      {/* Main Visual - Cargo Plane over Container Port */}
      <div className="relative w-full mt-6 md:mt-0 z-10 pointer-events-none select-none flex justify-center">
        <div className="relative w-full max-w-5xl aspect-[16/9] md:aspect-[2.2/1] overflow-hidden rounded-t-3xl shadow-2xl">
            <img 
                src="https://images.unsplash.com/photo-1578575437130-527eed3abbec?auto=format&fit=crop&w=1920&q=80"
                alt="Cargo plane flying over container port at night"
                className="w-full h-full object-cover object-center bg-gray-900"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = 'https://images.unsplash.com/photo-1494412574643-ff11b0a5c1c3?auto=format&fit=crop&w=1920&q=80';
                }}
                style={{
                    maskImage: 'linear-gradient(to bottom, rgba(0,0,0,1) 70%, rgba(0,0,0,0) 100%)',
                    WebkitMaskImage: 'linear-gradient(to bottom, rgba(0,0,0,1) 70%, rgba(0,0,0,0) 100%)'
                }}
            />
             {/* Gradient Overlay to ensure smooth blend into white background */}
            <div className="absolute bottom-0 left-0 w-full h-32 bg-gradient-to-t from-[#FFFFFF] via-[#FFFFFF]/80 to-transparent"></div>
        </div>
      </div>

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
              <div className="w-10 h-10 bg-[#1A1A1A] rounded-xl flex items-center justify-center text-white">
                {/* @ts-ignore */}
                <iconify-icon icon="solar:box-minimalistic-linear" width="24"></iconify-icon>
              </div>
              <div>
                <h2 className="text-xl font-bold text-[#1A1A1A]">Sign in</h2>
                <p className="text-xs text-gray-500">Select your role and access CargoShare</p>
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
      
      {/* Features Grid from Capabilities Page as "Below Fold" content */}
      <section className="max-w-[1440px] mx-auto px-6 md:px-12 py-20 border-t border-gray-100">
        <div className="grid md:grid-cols-2 gap-12 lg:gap-20">
            <div className="flex flex-col justify-center">
                <h2 className="text-4xl font-bold mb-6">Global Infrastructure</h2>
                <p className="text-lg text-gray-600 mb-8">
                    Access the best shipping rates while automating your fulfillment workflows for faster, cheaper, and more sustainable deliveries.
                </p>
            </div>
            <div className="grid grid-cols-2 gap-8">
                {[
                    { title: "Intelligent Routing", icon: "solar:routing-2-linear" },
                    { title: "Inventory Sync", icon: "solar:box-minimalistic-linear" },
                    { title: "Freight Forwarding", icon: "solar:globe-linear" },
                    { title: "Payments & Tax", icon: "solar:bill-check-linear" }
                ].map((item, i) => (
                    <div key={i} className="flex flex-col gap-4 p-6 bg-gray-50 rounded-2xl hover:bg-gray-100 transition-colors">
                        <div className="text-[#1A1A1A]">
                            {/* @ts-ignore */}
                            <iconify-icon icon={item.icon} width="32"></iconify-icon>
                        </div>
                        <h3 className="font-semibold text-lg">{item.title}</h3>
                    </div>
                ))}
            </div>
        </div>
      </section>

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

