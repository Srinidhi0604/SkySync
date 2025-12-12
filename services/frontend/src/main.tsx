import React, {
  useMemo,
  useRef,
  useState,
  useEffect,
  createContext,
  useContext,
  useCallback
} from "react";
import { createRoot } from "react-dom/client";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Line } from "@react-three/drei";
import * as THREE from "three";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutGrid,
  Box,
  Users,
  Map as MapIcon,
  Settings,
  Bell,
  Search,
  Plane,
  Anchor,
  TrendingUp,
  MoreHorizontal,
  CloudLightning,
  Calendar,
  Zap,
  DollarSign,
  ArrowRight,
  X,
  CheckCircle2,
  Clock,
  AlertCircle,
  FileText,
  LogOut,
  Package,
  LogIn,
  RefreshCw,
  Info,
  Shield,
  Activity,
  BookOpen
} from "lucide-react";

import { FreightIndexWidget } from "./components/FreightIndexWidget";
import { ShipmentTimeline, mapBookingToTimeline } from "./components/ShipmentTimeline";
import { RateSearchBookingView } from "./components/RateSearchBooking";

// --- API CONFIG ---
const base =
  (typeof window !== 'undefined' && (window as any).__GATEWAY_URL__) ||
  (typeof document !== 'undefined'
    ? document.querySelector('meta[name="gateway-url"]')?.getAttribute('content') || undefined
    : undefined) ||
  'http://localhost:8080';

// --- TYPES ---
type Flight = {
  flight_id: string;
  airline_id: string;
  flight_number: string;
  origin: string;
  destination: string;
  departure_time: string;
  available_kg: number;
};

type Booking = {
  id: string;
  flight_id: string;
  airline_id: string;
  amount_kg: number;
  status: string;
  idempotency_key: string;
  created_at?: string;
};

type User = {
  email: string;
  token: string;
};

type Toast = { id: string; message: string; type: "success" | "error" | "info" };

// --- Toasts ---
const ToastContext = createContext<{ showToast: (msg: string, type?: Toast["type"]) => void }>({ showToast: () => {} });

const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const showToast = (message: string, type: Toast["type"] = "info") => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 4000);
  };
  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className={`min-w-[240px] px-4 py-3 rounded-lg shadow-lg border text-sm ${
                t.type === "success"
                  ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-100"
                  : t.type === "error"
                  ? "bg-red-500/15 border-red-500/40 text-red-100"
                  : "bg-[#222] border-[#333] text-white"
              }`}
            >
              {t.message}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
};

const useToast = () => useContext(ToastContext);

// --- Error Boundary ---
class ErrorBoundary extends React.Component<{ children: React.ReactNode }, { hasError: boolean }> {
  constructor(props: any) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch(err: any) {
    console.error("UI error", err);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="w-full h-full flex items-center justify-center bg-[#050505] text-white">
          <div className="p-6 rounded-xl border border-[#333] bg-[#0b0b0b]">
            <h2 className="text-lg font-bold mb-2">Something went wrong</h2>
            <p className="text-sm text-[#888] mb-4">Try refreshing the page.</p>
            <button className="px-4 py-2 bg-white text-black rounded-lg" onClick={() => window.location.reload()}>
              Reload
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

// --- MOCK DATA FOR DISPLAY ---
const TEAM_DATA = [
  { name: "Alex Chen", role: "Logistics Lead", status: "online" },
  { name: "Sarah Miller", role: "Flight Coord", status: "busy" },
  { name: "James Wilson", role: "Ground Ops", status: "offline" },
];

// --- UTILS ---
const getPosition = (lat: number, lon: number, radius: number) => {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);
  const x = -(radius * Math.sin(phi) * Math.cos(theta));
  const z = radius * Math.sin(phi) * Math.sin(theta);
  const y = radius * Math.cos(phi);
  return new THREE.Vector3(x, y, z);
};

const generateCurves = (count: number, radius: number) => {
  const curves = [];
  for (let i = 0; i < count; i++) {
    const startLat = (Math.random() - 0.5) * 160;
    const startLon = (Math.random() - 0.5) * 360;
    const endLat = (Math.random() - 0.5) * 160;
    const endLon = (Math.random() - 0.5) * 360;

    const start = getPosition(startLat, startLon, radius);
    const end = getPosition(endLat, endLon, radius);

    const mid = start.clone().add(end).multiplyScalar(0.5).normalize().multiplyScalar(radius * 1.5);

    const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
    const points = curve.getPoints(50);
    curves.push(points);
  }
  return curves;
};

const generateIdempotencyKey = () => `ui-${Date.now()}-${Math.random().toString(36).slice(2)}`;

const Spinner = () => (
  <div className="flex items-center gap-2 text-xs text-[#777]">
    <div className="w-4 h-4 border-2 border-white/50 border-t-transparent rounded-full animate-spin" />
    Loading...
  </div>
);

// --- Hash Router (UI-only, no server routing required) ---
type Route =
  | { name: "dashboard" }
  | { name: "capacity" }
  | { name: "bookings_search" }
  | { name: "booking_detail"; id: string }
  | { name: "admin" }
  | { name: "status" };

function parseHash(): Route {
  const raw = (typeof window !== "undefined" && window.location.hash) || "";
  const h = raw.startsWith("#") ? raw.slice(1) : raw;
  const path = h.startsWith("/") ? h : `/${h}`;
  if (path.startsWith("/bookings/search")) return { name: "bookings_search" };
  const m = path.match(/^\/bookings\/([^/]+)$/);
  if (m) return { name: "booking_detail", id: decodeURIComponent(m[1]) };
  if (path.startsWith("/capacity")) return { name: "capacity" };
  if (path.startsWith("/admin")) return { name: "admin" };
  if (path.startsWith("/status")) return { name: "status" };
  return { name: "dashboard" };
}

function navigateHash(path: string) {
  if (typeof window === "undefined") return;
  const next = path.startsWith("#") ? path : `#${path.startsWith("/") ? path : `/${path}`}`;
  window.location.hash = next;
}

// --- 3D COMPONENTS ---
const Globe = () => {
  const earthRadius = 2;
  const curves = useMemo(() => generateCurves(16, earthRadius), []);
  const groupRef = useRef<THREE.Group>(null);

  useFrame(() => {
    if (groupRef.current) {
      groupRef.current.rotation.y += 0.0005;
    }
  });

  return (
    <group ref={groupRef}>
      <mesh>
        <sphereGeometry args={[earthRadius, 64, 64]} />
        <meshPhysicalMaterial color="#080808" roughness={0.8} metalness={0.2} clearcoat={0.0} />
      </mesh>
      <mesh>
        <sphereGeometry args={[earthRadius + 0.005, 32, 32]} />
        <meshBasicMaterial color="#333" wireframe transparent opacity={0.3} />
      </mesh>
      {curves.map((curve, i) => (
        <Line key={i} points={curve} color="white" lineWidth={1} transparent opacity={0.4} />
      ))}
    </group>
  );
};

const Scene = () => (
  <Canvas camera={{ position: [0, 0, 7], fov: 45 }}>
    <ambientLight intensity={2} />
    <directionalLight position={[5, 5, 5]} intensity={1} color="#ffffff" />
    <directionalLight position={[-5, 0, -5]} intensity={0.5} color="#eeeeee" />
    <Globe />
    <OrbitControls enableZoom={false} autoRotate autoRotateSpeed={0.3} enablePan={false} />
  </Canvas>
);

// --- UI COMPONENTS ---
const GlassCard: React.FC<{ children?: React.ReactNode; className?: string; delay?: number; onClick?: () => void }> = ({
  children,
  className = "",
  delay = 0,
  onClick,
}) => (
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: 10 }}
    transition={{ duration: 0.5, delay, ease: "easeOut" }}
    onClick={onClick}
    className={`bg-[#0a0a0a]/90 backdrop-blur-sm border border-[#1f1f1f] rounded-2xl p-6 shadow-xl shadow-black/40 ${className}`}
  >
    {children}
  </motion.div>
);

const NavItem = ({ icon, active = false, onClick, label }: { icon: React.ReactNode; active?: boolean; onClick: () => void; label: string }) => (
  <div className="relative group w-full flex justify-center">
    <button
      onClick={onClick}
      className={`p-3 rounded-xl transition-all duration-200 relative ${active ? "text-white bg-white/10" : "text-[#444] hover:text-white hover:bg-white/5"}`}
    >
      {icon}
      {active && <div className="absolute -right-5 top-1/2 -translate-y-1/2 w-1 h-8 bg-white rounded-l-full" />}
    </button>
    <span className="absolute left-16 top-1/2 -translate-y-1/2 px-2 py-1 bg-[#222] text-white text-[10px] rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap border border-[#333]">
      {label}
    </span>
  </div>
);

const Sidebar = ({
  activeTab,
  setActiveTab,
  user,
  onLogout,
}: {
  activeTab: string;
  setActiveTab: (t: string) => void;
  user: User | null;
  onLogout: () => void;
}) => (
  <aside className="w-20 h-full flex flex-col items-center py-8 gap-8 border-r border-[#1f1f1f] bg-[#050505] z-20">
    <div className="p-2 bg-white rounded-xl shadow-lg shadow-white/10 cursor-pointer" onClick={() => setActiveTab("dashboard")}>
      <Box className="w-6 h-6 text-black" strokeWidth={2.5} />
    </div>

    <nav className="flex flex-col gap-6 w-full items-center">
      <NavItem icon={<LayoutGrid size={22} />} active={activeTab === "dashboard"} onClick={() => setActiveTab("dashboard")} label="Dashboard" />
      <NavItem icon={<Search size={22} />} active={activeTab === "capacity"} onClick={() => setActiveTab("capacity")} label="Search Capacity" />
      <NavItem icon={<BookOpen size={22} />} active={activeTab === "bookings_search"} onClick={() => setActiveTab("bookings_search")} label="Bookings" />
      <NavItem icon={<Shield size={22} />} active={activeTab === "admin"} onClick={() => setActiveTab("admin")} label="Admin Portal" />
      <NavItem icon={<Activity size={22} />} active={activeTab === "status"} onClick={() => setActiveTab("status")} label="System Status" />
    </nav>

    <div className="mt-auto flex flex-col gap-6 items-center">
      <NavItem icon={<Settings size={22} />} active={activeTab === "settings"} onClick={() => setActiveTab("settings")} label="Settings" />
      {user ? (
        <div className="relative group">
          <div className="w-8 h-8 rounded-full bg-emerald-600 border border-emerald-400 flex items-center justify-center cursor-pointer hover:border-white transition-colors">
            <span className="text-[10px] font-bold text-white">{user.email.charAt(0).toUpperCase()}</span>
          </div>
          <button
            onClick={onLogout}
            className="absolute left-12 top-1/2 -translate-y-1/2 px-2 py-1 bg-[#222] text-white text-[10px] rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap border border-[#333] flex items-center gap-1"
          >
            <LogOut size={10} /> Logout
          </button>
        </div>
      ) : (
        <div className="w-8 h-8 rounded-full bg-[#1a1a1a] border border-[#333] flex items-center justify-center">
          <span className="text-[10px] font-bold text-[#666]">?</span>
        </div>
      )}
    </div>
  </aside>
);

const Header = ({ viewMode, setViewMode, notificationsOpen, setNotificationsOpen, user }: any) => (
  <header className="flex justify-between items-center mb-6 px-2 pt-6 relative z-30">
    <div className="flex items-center gap-6">
      <h1 className="text-xl font-semibold tracking-tight text-white flex items-center gap-2 select-none">CargoShare</h1>
      <div className="h-4 w-[1px] bg-[#333]" />
      <div className="flex gap-1 bg-[#111] p-1 rounded-full border border-[#222]">
        {["Overview", "Time", "Forecast"].map((mode) => (
          <button
            key={mode}
            onClick={() => setViewMode(mode.toLowerCase())}
            className={`px-4 py-1.5 rounded-full text-xs font-medium transition-colors ${
              viewMode === mode.toLowerCase() ? "bg-white text-black shadow-sm font-semibold" : "text-[#666] hover:text-white"
            }`}
          >
            {mode}
          </button>
        ))}
      </div>
    </div>

    <div className="flex items-center gap-6">
      {user && <span className="text-xs text-[#666]">{user.email}</span>}
      <div className="relative">
        <button onClick={() => setNotificationsOpen(!notificationsOpen)} className="relative group">
          <Bell className={`w-5 h-5 transition-colors ${notificationsOpen ? "text-white" : "text-[#444] hover:text-white"}`} />
          <div className="absolute -top-1 -right-0.5 w-2 h-2 bg-white rounded-full border border-black" />
        </button>
        <AnimatePresence>
          {notificationsOpen && (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              className="absolute right-0 top-8 w-72 bg-[#111] border border-[#222] rounded-xl shadow-2xl p-4 z-50"
            >
              <div className="flex justify-between items-center mb-3">
                <h4 className="text-xs font-semibold text-white">Notifications</h4>
                <span className="text-[10px] text-[#666]">Mark all read</span>
              </div>
              <div className="space-y-3">
                <div className="flex gap-3 items-start">
                  <div className="w-2 h-2 rounded-full bg-blue-500 mt-1.5 shrink-0" />
                  <div>
                    <p className="text-xs text-white">System Ready</p>
                    <p className="text-[10px] text-[#555] mt-0.5">All services connected.</p>
                  </div>
                </div>
                <div className="flex gap-3 items-start">
                  <div className="w-2 h-2 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                  <div>
                    <p className="text-xs text-white">Backend Online</p>
                    <p className="text-[10px] text-[#555] mt-0.5">API Gateway at {base}</p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  </header>
);

// --- LOGIN PAGE ---
const LoginPage = ({ onLogin, error, loading }: { onLogin: (email: string, password: string) => void; error: string; loading: boolean }) => {
  const [email, setEmail] = useState("forwarder@example.com");
  const [password, setPassword] = useState("password");

  return (
    <div className="flex-1 flex items-center justify-center z-10 relative">
      <GlassCard className="w-96 !bg-[#050505]/90">
        <div className="flex items-center gap-3 mb-8">
          <div className="p-3 bg-white rounded-xl">
            <Box className="w-6 h-6 text-black" strokeWidth={2.5} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">CargoShare</h2>
            <p className="text-xs text-[#666]">Air Cargo Capacity Platform</p>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="text-xs text-[#666] uppercase tracking-wider block mb-2">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-[#111] border border-[#222] rounded-lg px-4 py-3 text-sm text-white focus:outline-none focus:border-white/50"
              placeholder="Enter your email"
            />
          </div>
          <div>
            <label className="text-xs text-[#666] uppercase tracking-wider block mb-2">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-[#111] border border-[#222] rounded-lg px-4 py-3 text-sm text-white focus:outline-none focus:border-white/50"
              placeholder="Enter your password"
            />
          </div>

          {error && (
            <div className="flex items-center gap-2 text-red-400 text-xs bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
              <AlertCircle size={14} />
              {error}
            </div>
          )}

          <button
            onClick={() => onLogin(email, password)}
            disabled={loading}
            className="w-full py-3 bg-white text-black font-semibold rounded-lg hover:bg-[#ddd] transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {loading ? (
              <span>Signing in...</span>
            ) : (
              <>
                <LogIn size={16} /> Sign In
              </>
            )}
          </button>
        </div>

        <div className="mt-6 pt-4 border-t border-[#1f1f1f]">
          <p className="text-[10px] text-[#555] text-center">
            Demo accounts: forwarder@example.com, airline_admin@example.com, platform_admin@example.com
            <br />
            Password: password
          </p>
        </div>
      </GlassCard>
    </div>
  );
};

// --- SEARCH PAGE ---
const SearchPage = ({ onBook, showToast }: { onBook: (flight: Flight, amount: number) => Promise<void>; showToast: (msg: string, type?: any) => void }) => {
  const [origin, setOrigin] = useState("DEL");
  const [destination, setDestination] = useState("LHR");
  const [airline, setAirline] = useState<string>("");
  const [minCapacity, setMinCapacity] = useState<number>(0);
  const [dateFrom, setDateFrom] = useState<string>("");
  const [dateTo, setDateTo] = useState<string>("");
  const [sort, setSort] = useState<{ key: "departure" | "available"; dir: "asc" | "desc" }>({ key: "departure", dir: "asc" });
  const [flights, setFlights] = useState<Flight[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [bookingFlight, setBookingFlight] = useState<Flight | null>(null);
  const [bookingAmount, setBookingAmount] = useState(500);
  const [bookingStatus, setBookingStatus] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const searchFlights = async () => {
    setLoading(true);
    setError("");
    setPage(1);
    try {
      const res = await fetch(`${base}/search?origin=${origin}&destination=${destination}`);
      const json = await res.json();
      if (Array.isArray(json)) {
        setFlights(json);
      } else {
        setError(json.error || "Search failed");
      }
    } catch (err: any) {
      setError(err.message || "Network error");
    } finally {
      setLoading(false);
    }
  };

  const filtered = useMemo(() => {
    let list = flights.slice();
    if (airline) list = list.filter((f) => f.airline_id === airline);
    if (minCapacity > 0) list = list.filter((f) => f.available_kg >= minCapacity);
    if (dateFrom) list = list.filter((f) => new Date(f.departure_time) >= new Date(dateFrom));
    if (dateTo) list = list.filter((f) => new Date(f.departure_time) <= new Date(dateTo));
    list.sort((a, b) => {
      if (sort.key === "departure") {
        const diff = new Date(a.departure_time).getTime() - new Date(b.departure_time).getTime();
        return sort.dir === "asc" ? diff : -diff;
      }
      const diff = a.available_kg - b.available_kg;
      return sort.dir === "asc" ? diff : -diff;
    });
    return list;
  }, [flights, airline, minCapacity, dateFrom, dateTo, sort]);

  const visible = filtered.slice(0, page * pageSize);

  const handleBook = async () => {
    if (!bookingFlight) return;
    setBookingStatus("booking...");
    try {
      await onBook(bookingFlight, bookingAmount);
      setBookingStatus("Booking confirmed!");
      showToast("Booking confirmed", "success");
      setBookingFlight(null);
      searchFlights(); // Refresh
    } catch (err: any) {
      const msg = err.message || "Booking failed";
      setBookingStatus(msg);
      showToast(msg, "error");
    }
  };

  return (
    <div className="flex-1 p-6 z-10 relative overflow-y-auto">
      <div className="max-w-5xl mx-auto">
        <GlassCard className="mb-6">
          <h2 className="text-lg font-bold text-white mb-4">Search Available Capacity</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
            <div>
              <label className="text-xs text-[#666] uppercase tracking-wider block mb-2">Origin</label>
              <input
                aria-label="Origin"
                value={origin}
                onChange={(e) => setOrigin(e.target.value.toUpperCase())}
                className="w-full bg-[#111] border border-[#222] rounded-lg px-4 py-3 text-sm text-white focus:outline-none focus:border-white/50"
                placeholder="DEL"
              />
            </div>
            <div>
              <label className="text-xs text-[#666] uppercase tracking-wider block mb-2">Destination</label>
              <input
                aria-label="Destination"
                value={destination}
                onChange={(e) => setDestination(e.target.value.toUpperCase())}
                className="w-full bg-[#111] border border-[#222] rounded-lg px-4 py-3 text-sm text-white focus:outline-none focus:border-white/50"
                placeholder="LHR"
              />
            </div>
            <div className="flex items-end gap-2">
              <button
                onClick={searchFlights}
                disabled={loading}
                className="flex-1 px-6 py-3 bg-white text-black font-semibold rounded-lg hover:bg-[#ddd] transition-colors flex items-center gap-2 justify-center"
              >
                <Search size={16} />
                {loading ? "Searching..." : "Search"}
              </button>
              {loading && <Spinner />}
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 md:grid-cols-5 gap-4">
            <div>
              <label className="text-xs text-[#666] uppercase tracking-wider block mb-2">Airline</label>
              <select
                aria-label="Airline"
                value={airline}
                onChange={(e) => setAirline(e.target.value)}
                className="w-full bg-[#111] border border-[#222] rounded-lg px-3 py-2 text-sm text-white"
              >
                <option value="">Any</option>
                <option value="ALPHA">ALPHA</option>
                <option value="BRAVO">BRAVO</option>
                <option value="CHARLIE">CHARLIE</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-[#666] uppercase tracking-wider block mb-2">Min Capacity (kg)</label>
              <input
                aria-label="Minimum capacity"
                type="number"
                value={minCapacity}
                onChange={(e) => setMinCapacity(Number(e.target.value))}
                className="w-full bg-[#111] border border-[#222] rounded-lg px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="text-xs text-[#666] uppercase tracking-wider block mb-2">From</label>
              <input
                aria-label="Departure from"
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className="w-full bg-[#111] border border-[#222] rounded-lg px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="text-xs text-[#666] uppercase tracking-wider block mb-2">To</label>
              <input
                aria-label="Departure to"
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                className="w-full bg-[#111] border border-[#222] rounded-lg px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="text-xs text-[#666] uppercase tracking-wider block mb-2">Sort</label>
              <select
                aria-label="Sort"
                value={`${sort.key}-${sort.dir}`}
                onChange={(e) => {
                  const [key, dir] = e.target.value.split("-") as any;
                  setSort({ key, dir });
                }}
                className="w-full bg-[#111] border border-[#222] rounded-lg px-3 py-2 text-sm text-white"
              >
                <option value="departure-asc">Departure ↑</option>
                <option value="departure-desc">Departure ↓</option>
                <option value="available-desc">Available kg ↓</option>
                <option value="available-asc">Available kg ↑</option>
              </select>
            </div>
          </div>

          {error && <p className="text-red-400 text-xs mt-3">{error}</p>}
        </GlassCard>

        <GlassCard>
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-sm font-medium text-white">Results ({filtered.length})</h3>
            <div className="text-[11px] text-[#666]">Showing {visible.length} of {filtered.length}</div>
          </div>

          {loading && (
            <div className="space-y-2">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-16 rounded-lg bg-[#111] border border-[#222] animate-pulse" />
              ))}
            </div>
          )}

          {!loading && filtered.length === 0 && (
            <div className="text-center text-[#666] text-sm py-8">
              No flights found. Adjust filters or retry.
              <button className="block mx-auto mt-3 px-4 py-2 bg-white text-black rounded-lg" onClick={searchFlights}>Retry</button>
            </div>
          )}

          {!loading && visible.length > 0 && (
            <div className="space-y-3">
              {visible.map((f) => (
                <div
                  key={f.flight_id}
                  className="flex items-center justify-between p-4 bg-[#111] border border-[#222] rounded-xl hover:border-[#333] transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="p-2 bg-[#1a1a1a] rounded-lg">
                      <Plane size={20} className="text-white" />
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold text-white">{f.flight_number}</h4>
                      <p className="text-xs text-[#666]">
                        {f.origin} → {f.destination}
                      </p>
                      <p className="text-[10px] text-[#555]">{new Date(f.departure_time).toLocaleString()}</p>
                    </div>
                  </div>
                  <div className="text-right flex items-center gap-4">
                    <div>
                      <p className="text-lg font-bold text-emerald-400">{f.available_kg} kg</p>
                      <p className="text-[10px] text-[#666] uppercase">Available</p>
                    </div>
                    <button
                      onClick={() => setBookingFlight(f)}
                      className="px-4 py-2 bg-white text-black text-xs font-semibold rounded-lg hover:bg-[#ddd] transition-colors"
                    >
                      Book
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {!loading && visible.length < filtered.length && (
            <div className="mt-4 text-center">
              <button
                className="px-4 py-2 bg-white text-black rounded-lg hover:bg-[#ddd]"
                onClick={() => setPage((p) => p + 1)}
              >
                Load more
              </button>
            </div>
          )}
        </GlassCard>

        {/* Booking Modal */}
        <AnimatePresence>
          {bookingFlight && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
              onClick={() => setBookingFlight(null)}
            >
              <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
                className="bg-[#0a0a0a] border border-[#333] rounded-2xl p-8 max-w-md w-full shadow-2xl"
              >
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <h2 className="text-lg font-bold text-white">Book Capacity</h2>
                    <p className="text-xs text-[#666]">{bookingFlight.flight_number}</p>
                  </div>
                  <button onClick={() => setBookingFlight(null)} className="text-[#444] hover:text-white">
                    <X size={20} />
                  </button>
                </div>

                <div className="space-y-4 mb-6">
                  <div className="flex justify-between text-sm">
                    <span className="text-[#666]">Route</span>
                    <span className="text-white">
                      {bookingFlight.origin} → {bookingFlight.destination}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-[#666]">Airline</span>
                    <span className="text-white">{bookingFlight.airline_id}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-[#666]">Available</span>
                    <span className="text-emerald-400">{bookingFlight.available_kg} kg</span>
                  </div>
                  <div>
                    <label className="text-xs text-[#666] uppercase tracking-wider block mb-2">Amount (kg)</label>
                    <input
                      type="number"
                      value={bookingAmount}
                      onChange={(e) => setBookingAmount(Number(e.target.value))}
                      max={bookingFlight.available_kg}
                      className="w-full bg-[#111] border border-[#222] rounded-lg px-4 py-3 text-sm text-white focus:outline-none focus:border-white/50"
                    />
                  </div>
                </div>

                {bookingStatus && (
                  <div
                    className={`text-xs mb-4 p-2 rounded-lg ${
                      bookingStatus.includes("confirmed") ? "bg-emerald-500/10 text-emerald-400" : "bg-[#111] text-[#888]"
                    }`}
                  >
                    {bookingStatus}
                  </div>
                )}

                <button
                  onClick={handleBook}
                  disabled={bookingAmount <= 0 || bookingAmount > bookingFlight.available_kg}
                  className="w-full py-3 bg-white text-black font-semibold rounded-lg hover:bg-[#ddd] transition-colors disabled:opacity-50"
                >
                  Confirm Booking
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

const BookingDetailPage = ({ id, onBack, showToast }: { id: string; onBack: () => void; showToast: (m: string, t?: any) => void }) => {
  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      setLoading(true);
      setError("");
      try {
        // For non-Air modes we create mocked bookings client-side.
        if (id.startsWith("mock-bkg-")) {
          setBooking({
            id,
            flight_id: "N/A",
            airline_id: "MOCK",
            amount_kg: 0,
            status: "CONFIRMED",
            idempotency_key: "mock",
            created_at: new Date().toISOString(),
          });
          return;
        }
        const res = await fetch(`${base}/bookings/${encodeURIComponent(id)}`);
        if (!res.ok) throw new Error(`Booking not found (${res.status})`);
        const json = await res.json();
        setBooking(json);
      } catch (e: any) {
        setError(e.message || "Failed to load booking");
        showToast(e.message || "Failed to load booking", "error");
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  const steps = mapBookingToTimeline({ status: booking?.status, created_at: booking?.created_at, mode: "Air" });

  return (
    <div className="flex-1 p-6 z-10 relative overflow-y-auto">
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div className="bg-[#0a0a0a]/90 backdrop-blur-sm border border-[#1f1f1f] rounded-2xl p-6 shadow-xl shadow-black/40">
            <div className="flex justify-between items-start">
              <div>
                <h2 className="text-lg font-bold text-white">Shipment Detail</h2>
                <p className="text-xs text-[#666]">Booking ID: {id}</p>
              </div>
              <button className="px-3 py-2 bg-[#111] border border-[#222] rounded-lg text-xs text-white hover:border-white/30" onClick={onBack}>
                Back
              </button>
            </div>
            {loading && <div className="mt-4"><Spinner /></div>}
            {error && <div className="mt-4 text-red-300 text-xs">{error}</div>}
            {booking && (
              <div className="mt-6 grid grid-cols-2 gap-4 text-sm">
                <div className="p-4 rounded-xl bg-[#111] border border-[#222]">
                  <div className="text-[10px] text-[#666] uppercase">Status</div>
                  <div className="text-white font-semibold">{booking.status}</div>
                </div>
                <div className="p-4 rounded-xl bg-[#111] border border-[#222]">
                  <div className="text-[10px] text-[#666] uppercase">Amount</div>
                  <div className="text-white font-semibold">{booking.amount_kg} kg</div>
                </div>
                <div className="p-4 rounded-xl bg-[#111] border border-[#222]">
                  <div className="text-[10px] text-[#666] uppercase">Airline</div>
                  <div className="text-white font-semibold">{booking.airline_id}</div>
                </div>
                <div className="p-4 rounded-xl bg-[#111] border border-[#222]">
                  <div className="text-[10px] text-[#666] uppercase">Created</div>
                  <div className="text-white font-semibold">{booking.created_at ? new Date(booking.created_at).toLocaleString() : "—"}</div>
                </div>
              </div>
            )}
          </div>
        </div>
        <div className="lg:col-span-1">
          <ShipmentTimeline steps={steps} />
        </div>
      </div>
    </div>
  );
};

const AdminPortalPage = () => (
  <div className="flex-1 p-6 z-10 relative overflow-y-auto">
    <div className="max-w-4xl mx-auto">
      <div className="bg-[#0a0a0a]/90 backdrop-blur-sm border border-[#1f1f1f] rounded-2xl p-8 shadow-xl shadow-black/40">
        <h2 className="text-lg font-bold text-white mb-2">Admin Portal</h2>
        <p className="text-sm text-[#666]">UI-only placeholder for admin operations (RBAC-gated). Backend remains unchanged.</p>
      </div>
    </div>
  </div>
);

const SystemStatusPage = () => (
  <div className="flex-1 p-6 z-10 relative overflow-y-auto">
    <div className="max-w-4xl mx-auto">
      <div className="bg-[#0a0a0a]/90 backdrop-blur-sm border border-[#1f1f1f] rounded-2xl p-8 shadow-xl shadow-black/40">
        <h2 className="text-lg font-bold text-white mb-2">System Status</h2>
        <p className="text-sm text-[#666]">Service health & degraded mode guidance. (UI-only)</p>
      </div>
    </div>
  </div>
);

// --- BOOKINGS PAGE ---
const BookingsPage = ({
  bookings,
  onRefresh,
  onLoadMore,
  hasMore,
  loading
}: {
  bookings: Booking[];
  onRefresh: () => void;
  onLoadMore: () => void;
  hasMore: boolean;
  loading: boolean;
}) => (
  <div className="flex-1 p-6 z-10 relative overflow-y-auto">
    <div className="max-w-4xl mx-auto">
      <GlassCard>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-bold text-white">My Bookings</h2>
          <div className="flex gap-2">
            <button className="px-3 py-2 bg-[#111] border border-[#222] rounded-lg text-xs text-white hover:border-white/30 flex items-center gap-1" onClick={onRefresh}>
              <RefreshCw size={14} /> Refresh
            </button>
          </div>
        </div>
        {loading && <Spinner />}
        {bookings.length === 0 && !loading ? (
          <p className="text-[#666] text-sm">No bookings yet. Search and book capacity.</p>
        ) : (
          <div className="space-y-3">
            {bookings.map((b) => (
              <div key={b.id} className="flex items-center justify-between p-4 bg-[#111] border border-[#222] rounded-xl">
                <div className="flex items-center gap-4">
                  <div
                    className={`p-2 rounded-lg ${b.status === "CONFIRMED" ? "bg-emerald-500/20" : "bg-amber-500/20"}`}
                  >
                    {b.status === "CONFIRMED" ? (
                      <CheckCircle2 size={20} className="text-emerald-400" />
                    ) : (
                      <Clock size={20} className="text-amber-400" />
                    )}
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-white">Booking {b.id.slice(0, 8)}...</h4>
                    <p className="text-xs text-[#666]">Airline: {b.airline_id}</p>
                    {b.created_at && <p className="text-[10px] text-[#555]">{new Date(b.created_at).toLocaleString()}</p>}
                    <p className="text-[10px] text-[#555]">Idempotency: {b.idempotency_key}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold text-white">{b.amount_kg} kg</p>
                  <p className={`text-xs ${b.status === "CONFIRMED" ? "text-emerald-400" : "text-amber-400"}`}>{b.status}</p>
                </div>
              </div>
            ))}
          </div>
        )}
        {hasMore && (
          <div className="mt-4 text-center">
            <button className="px-4 py-2 bg-white text-black rounded-lg hover:bg-[#ddd]" onClick={onLoadMore}>
              Load more
            </button>
          </div>
        )}
      </GlassCard>
    </div>
  </div>
);

// --- DASHBOARD ---
const StatBox = ({ icon, label, value }: { icon: any; label: string; value: string }) => (
  <div className="flex flex-col gap-1 p-3 rounded-lg bg-[#111] border border-[#1f1f1f] hover:border-[#333] transition-colors group cursor-default">
    <div className="text-[#666] group-hover:text-white transition-colors mb-1">{icon}</div>
    <span className="text-lg font-bold tracking-tight text-white">{value}</span>
    <span className="text-[10px] text-[#555] uppercase tracking-wider">{label}</span>
  </div>
);

const Dashboard = ({ bookings, user }: { bookings: Booking[]; user: User }) => {
  const confirmedCount = bookings.filter((b) => b.status === "CONFIRMED").length;
  const totalKg = bookings.reduce((sum, b) => sum + b.amount_kg, 0);

  return (
    <div className="flex-1 grid grid-cols-12 gap-6 h-full pb-6 relative z-10 px-6">
      {/* Left Column */}
      <div className="col-span-3 flex flex-col gap-6 h-full">
        <GlassCard className="flex flex-col gap-6" delay={0.1}>
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-medium text-white">Operations</h3>
            <MoreHorizontal className="w-4 h-4 text-[#444] cursor-pointer hover:text-white" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <StatBox icon={<Package size={14} />} label="Bookings" value={String(bookings.length)} />
            <StatBox icon={<CheckCircle2 size={14} />} label="Confirmed" value={String(confirmedCount)} />
            <StatBox icon={<Zap size={14} />} label="Total KG" value={String(totalKg)} />
            <StatBox icon={<Plane size={14} />} label="Airlines" value="3" />
          </div>
        </GlassCard>

        <GlassCard className="flex-1 overflow-hidden flex flex-col" delay={0.2}>
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-sm font-medium text-white">Recent Bookings</h3>
          </div>
          <div className="flex-1 overflow-y-auto space-y-2 pr-2 custom-scrollbar">
            {bookings.length === 0 ? (
              <p className="text-[#444] text-xs text-center py-8">No bookings yet</p>
            ) : (
              bookings.slice(0, 5).map((b) => (
                <div key={b.id} className="flex items-center gap-3 p-2.5 rounded-lg bg-[#111] border border-transparent hover:border-[#222]">
                  <div className={`w-1.5 h-1.5 rounded-full ${b.status === "CONFIRMED" ? "bg-emerald-400" : "bg-amber-400"}`} />
                  <div className="flex-1">
                    <h4 className="text-xs font-semibold text-white">{b.id.slice(0, 8)}...</h4>
                    <p className="text-[10px] text-[#555]">{b.amount_kg} kg</p>
                  </div>
                  <span className="text-[9px] text-[#555]">{b.status}</span>
                </div>
              ))
            )}
          </div>
        </GlassCard>
      </div>

      {/* Center Column */}
      <div className="col-span-6 flex flex-col items-center justify-center relative pointer-events-none">
        <div className="pointer-events-auto">
          <GlassCard className="w-96 !bg-[#050505]/80 !backdrop-blur-xl !border-[#333] !shadow-2xl">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.4)]" />
              <span className="text-[10px] font-medium text-[#666] uppercase tracking-wide">System Online</span>
            </div>
            <h2 className="text-lg font-semibold tracking-tight mb-2">Welcome, {user.email.split("@")[0]}</h2>
            <p className="text-sm text-[#666] mb-4">Air cargo capacity booking platform</p>
            <div className="flex gap-4 items-center">
              <div className="flex-1 h-20 flex items-center justify-center relative bg-[#111] rounded-lg border border-[#222]">
                <Plane className="text-white transform -rotate-45 opacity-80" size={32} strokeWidth={1} />
              </div>
            </div>
          </GlassCard>
        </div>
      </div>

      {/* Right Column */}
      <div className="col-span-3 flex flex-col gap-6">
        <GlassCard delay={0.3}>
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-sm font-medium text-white">Status</h3>
            <span className="text-[10px] text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded-full bg-emerald-500/10">Live</span>
          </div>
          <div className="space-y-4">
            <div className="flex justify-between text-xs">
              <span className="text-[#666]">API Gateway</span>
              <span className="text-emerald-400">Connected</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-[#666]">Auth Service</span>
              <span className="text-emerald-400">Online</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-[#666]">Booking Service</span>
              <span className="text-emerald-400">Online</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-[#666]">Connectors</span>
              <span className="text-emerald-400">3 Active</span>
            </div>
          </div>
        </GlassCard>

        <GlassCard className="flex-1" delay={0.4}>
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-sm font-medium text-white">Quick Stats</h3>
          </div>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="font-medium text-[#888]">Capacity Used</span>
                <span className="font-mono text-white">{Math.min(100, Math.round((totalKg / 50000) * 100))}%</span>
              </div>
              <div className="w-full h-[2px] bg-[#1a1a1a] rounded-full overflow-hidden">
                <div className="h-full rounded-full bg-white" style={{ width: `${Math.min(100, Math.round((totalKg / 50000) * 100))}%` }} />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="font-medium text-[#888]">Success Rate</span>
                <span className="font-mono text-white">{bookings.length > 0 ? Math.round((confirmedCount / bookings.length) * 100) : 0}%</span>
              </div>
              <div className="w-full h-[2px] bg-[#1a1a1a] rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full bg-emerald-400"
                  style={{ width: `${bookings.length > 0 ? Math.round((confirmedCount / bookings.length) * 100) : 0}%` }}
                />
              </div>
            </div>
          </div>
        </GlassCard>

        {/* Freight Index (Freightos-style) */}
        <FreightIndexWidget />
      </div>
    </div>
  );
};

// --- PLACEHOLDER PAGES ---
const PlaceholderPage = ({ title, icon: Icon, description }: { title: string; icon: any; description: string }) => (
  <div className="flex-1 flex flex-col items-center justify-center z-10 relative pointer-events-none">
    <GlassCard className="pointer-events-auto p-12 flex flex-col items-center gap-4 text-center max-w-md">
      <div className="w-16 h-16 rounded-full bg-[#111] border border-[#222] flex items-center justify-center mb-2">
        <Icon size={32} className="text-white" />
      </div>
      <h2 className="text-2xl font-bold text-white">{title}</h2>
      <p className="text-[#666]">{description}</p>
    </GlassCard>
  </div>
);

// --- APP ROOT ---
const HealthPanel = () => {
  const [statuses, setStatuses] = useState<Record<string, string>>({});
  const services = ["gateway", "auth", "booking", "aggregator", "ledger"];
  const fetchHealth = useCallback(async () => {
    const next: Record<string, string> = {};
    await Promise.all(
      services.map(async (svc) => {
        try {
          const res = await fetch(`${base}/health/${svc}`);
          const json = await res.json();
          next[svc] = json.status || (res.ok ? "ok" : "degraded");
        } catch {
          next[svc] = "down";
        }
      })
    );
    setStatuses(next);
  }, []);

  useEffect(() => {
    fetchHealth();
    const t = setInterval(fetchHealth, 30000);
    return () => clearInterval(t);
  }, [fetchHealth]);

  const badge = (s: string) =>
    `px-2 py-1 rounded-full text-[10px] uppercase ${
      s === "ok" ? "bg-emerald-500/20 text-emerald-300" : s === "degraded" ? "bg-amber-500/20 text-amber-200" : "bg-red-500/20 text-red-200"
    }`;

  return (
    <GlassCard className="mt-4">
      <div className="flex justify-between items-center mb-3">
        <h4 className="text-sm font-medium text-white">Health</h4>
        <span className="text-[10px] text-[#666]">{base}</span>
      </div>
      <div className="grid grid-cols-2 gap-2">
        {services.map((s) => (
          <div key={s} className="flex items-center justify-between text-xs text-white">
            <span className="text-[#aaa]">{s}</span>
            <span className={badge(statuses[s] || "down")}>{statuses[s] || "down"}</span>
          </div>
        ))}
      </div>
    </GlassCard>
  );
};

export default function App() {
  const { showToast } = useToast();
  const [user, setUser] = useState<User | null>(null);
  const [route, setRoute] = useState<Route>(() => parseHash());
  const [activeTab, setActiveTab] = useState<string>(() => parseHash().name);
  const [viewMode, setViewMode] = useState("overview");
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loginError, setLoginError] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);
  const [bookingsLoading, setBookingsLoading] = useState(false);
  const [bookingPage, setBookingPage] = useState(1);
  const pageSize = 25;

  useEffect(() => {
    const stored = sessionStorage.getItem("cargoshare:user");
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        if (parsed?.token) setUser(parsed);
      } catch {}
    }
  }, []);

  useEffect(() => {
    const onHash = () => {
      const r = parseHash();
      setRoute(r);
      setActiveTab(r.name);
    };
    window.addEventListener("hashchange", onHash);
    onHash();
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  const handleLogin = async (email: string, password: string) => {
    setLoginLoading(true);
    setLoginError("");
    try {
      const res = await fetch(`${base}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const json = await res.json();
      if (json.token) {
        const u = { email, token: json.token };
        setUser(u);
        sessionStorage.setItem("cargoshare:user", JSON.stringify(u));
        setActiveTab("dashboard");
        showToast("Logged in", "success");
      } else {
        setLoginError(json.error || "Login failed");
        showToast(json.error || "Login failed", "error");
      }
    } catch (err: any) {
      setLoginError(err.message || "Network error");
      showToast(err.message || "Network error", "error");
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = () => {
    setUser(null);
    setBookings([]);
    sessionStorage.removeItem("cargoshare:user");
    setActiveTab("dashboard");
  };

  const fetchBookings = async (page = 1) => {
    setBookingsLoading(true);
    try {
      const res = await fetch(`${base}/bookings?limit=${pageSize}&offset=${(page - 1) * pageSize}`);
      const json = await res.json();
      if (Array.isArray(json)) {
        if (page === 1) setBookings(json);
        else setBookings((prev) => [...prev, ...json]);
      }
    } catch (err: any) {
      showToast(err.message || "Failed to load bookings", "error");
    } finally {
      setBookingsLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchBookings(1);
      setBookingPage(1);
    }
  }, [user]);

  const handleBook = async (flight: Flight, amount: number) => {
    const idempKey = generateIdempotencyKey();
    const res = await fetch(`${base}/bookings`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Idempotency-Key": idempKey,
        ...(user ? { Authorization: `Bearer ${user.token}` } : {}),
      },
      body: JSON.stringify({
        flight_id: flight.flight_id,
        airline_id: flight.airline_id,
        amount_kg: amount,
      }),
    });
    const json = await res.json();
    if (json.error) {
      throw new Error(json.error);
    }
    setBookings((prev) => [json, ...prev]);
  };

  const hasMoreBookings = bookings.length >= bookingPage * pageSize;

  const loadMoreBookings = () => {
    const next = bookingPage + 1;
    setBookingPage(next);
    fetchBookings(next);
  };

  // If not logged in, show login page
  if (!user) {
    return (
      <ErrorBoundary>
        <ToastProvider>
          <div className="flex w-full h-screen bg-[#050505] text-white overflow-hidden selection:bg-white selection:text-black font-sans">
            <div className="absolute inset-0 z-0 pointer-events-none">
              <Scene />
              <div className="absolute inset-0 bg-gradient-to-r from-[#050505] via-transparent to-[#050505] opacity-50" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-transparent to-transparent opacity-50" />
            </div>
            <LoginPage onLogin={handleLogin} error={loginError} loading={loginLoading} />
          </div>
        </ToastProvider>
      </ErrorBoundary>
    );
  }

  return (
    <ErrorBoundary>
      <ToastProvider>
        <div className="flex w-full h-screen bg-[#050505] text-white overflow-hidden selection:bg-white selection:text-black font-sans">
          <Sidebar
            activeTab={activeTab}
            setActiveTab={(t) => {
              // map tab to routes
              if (t === "dashboard") navigateHash("/dashboard");
              else if (t === "capacity") navigateHash("/capacity");
              else if (t === "bookings_search") navigateHash("/bookings/search");
              else if (t === "admin") navigateHash("/admin");
              else if (t === "status") navigateHash("/status");
              else navigateHash("/dashboard");
            }}
            user={user}
            onLogout={handleLogout}
          />

          <main className="flex-1 relative flex flex-col">
            <div className="absolute inset-0 z-0 pointer-events-none">
              <Scene />
              <div className="absolute inset-0 bg-gradient-to-r from-[#050505] via-transparent to-[#050505] opacity-50" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-transparent to-transparent opacity-50" />
            </div>

            <Header viewMode={viewMode} setViewMode={setViewMode} notificationsOpen={notificationsOpen} setNotificationsOpen={setNotificationsOpen} user={user} />

            <div className="flex-1 relative overflow-hidden flex flex-col">
              <AnimatePresence mode="wait">
                {route.name === "dashboard" && (
                  <motion.div key="dashboard" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex-1 flex flex-col">
                    <Dashboard bookings={bookings} user={user} />
                    <HealthPanel />
                  </motion.div>
                )}

                {route.name === "capacity" && (
                  <motion.div key="capacity" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex-1 flex flex-col">
                    <SearchPage onBook={handleBook} showToast={showToast} />
                  </motion.div>
                )}

                {route.name === "bookings_search" && (
                  <motion.div key="bookings_search" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex-1 flex flex-col">
                    <RateSearchBookingView onToast={showToast} onNavigate={(p) => navigateHash(p)} />
                  </motion.div>
                )}

                {route.name === "booking_detail" && (
                  <motion.div key={`booking_${route.id}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex-1 flex flex-col">
                    <BookingDetailPage id={route.id} onBack={() => navigateHash("/bookings/search")} showToast={showToast} />
                  </motion.div>
                )}

                {route.name === "admin" && (
                  <motion.div key="admin" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex-1 flex flex-col">
                    <AdminPortalPage />
                  </motion.div>
                )}

                {route.name === "status" && (
                  <motion.div key="status" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex-1 flex flex-col">
                    <SystemStatusPage />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </main>
        </div>
      </ToastProvider>
    </ErrorBoundary>
  );
}

const rootElement = document.getElementById("root");
if (rootElement) {
  createRoot(rootElement).render(<App />);
}
