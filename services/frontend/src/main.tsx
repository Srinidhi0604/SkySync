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
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutGrid,
  Box,
  ChevronDown,
  Settings,
  Bell,
  Search,
  Sparkles,
  Plane,
  TrendingUp,
  Zap,
  DollarSign,
  ArrowRight,
  X,
  CheckCircle2,
  Clock,
  AlertCircle,
  LogOut,
  Package,
  LogIn,
  RefreshCw,
  Shield,
  Activity,
  Menu,
  FileText,
  Truck,
  BarChart3,
  Users,
  Globe
} from "lucide-react";

import { FreightIndexWidget } from "./components/FreightIndexWidget";
import { ShipmentTimeline, mapBookingToTimeline } from "./components/ShipmentTimeline";
import { RateSearchBookingView } from "./components/RateSearchBooking";
import { CapabilitiesPage } from "./components/CapabilitiesPage";
import { LandingPage } from "./pages/LandingPage";
import { AIChatBooking } from "./components/AIChatBooking";
import { CarrierDashboardPage } from "./pages/CarrierDashboardPage";
import { OperationsConsolePage } from "./pages/platform/OperationsConsolePage";
import { IntegrationHubPage } from "./pages/platform/IntegrationHubPage";
import { TenantAdminPage } from "./pages/platform/TenantAdminPage";
import { WorkflowBuilderPage } from "./pages/platform/WorkflowBuilderPage";
import { UsageMeteringPage } from "./pages/platform/UsageMeteringPage";
import { IntelligencePage } from "./pages/platform/IntelligencePage";
import { PricingPage } from "./pages/PricingPage";

// New workspace pages
import { AdvancedBookingWorkspace } from "./pages/workspace/AdvancedBookingWorkspace";
import { LaneIntelligencePage } from "./pages/workspace/LaneIntelligencePage";
import { ApprovalQueuePage } from "./pages/workspace/ApprovalQueuePage";
import { FallbackViewerPage } from "./pages/workspace/FallbackViewerPage";
import { CarrierPerformancePage } from "./pages/workspace/CarrierPerformancePage";
import { BookingRulesPlayground } from "./pages/workspace/BookingRulesPlayground";
import { TrustCompliancePage } from "./pages/workspace/TrustCompliancePage";

// Carrier-first pages (distinct experience from Forwarder)
import { CarrierOverviewDashboardPage } from "./pages/carrier/CarrierOverviewDashboardPage";
import { CarrierCapacityManagementPage } from "./pages/carrier/CarrierCapacityManagementPage";
import { CarrierPricingOffersPage } from "./pages/carrier/CarrierPricingOffersPage";
import { CarrierInboundBookingsPage } from "./pages/carrier/CarrierInboundBookingsPage";
import { CarrierIntegrationsPage } from "./pages/carrier/CarrierIntegrationsPage";
import { CarrierSettingsPage } from "./pages/carrier/CarrierSettingsPage";
import { CarrierSettlementFinancePage } from "./pages/carrier/CarrierSettlementFinancePage";

// Cinematic UI pages (Still dark mode, might need refactoring or removal if full light mode is required)
// For now, I will keep them but prioritize the new Light Theme app structure
import { DashboardPage as CinematicDashboard } from "./pages/cinematic/DashboardPage";
import { SearchCapacityPage as CinematicSearch } from "./pages/cinematic/SearchCapacityPage";
import { RateSearchBookingPage as CinematicRateSearch } from "./pages/cinematic/RateSearchBookingPage";
import { ShipmentTrackingPage as CinematicTracking } from "./pages/cinematic/ShipmentTrackingPage";
import { SystemStatusPage as CinematicStatus } from "./pages/cinematic/SystemStatusPage";
import { AirlineAdminPage as CinematicAdmin } from "./pages/cinematic/AirlineAdminPage";
import { ReconciliationPage as CinematicReconciliation } from "./pages/cinematic/ReconciliationPage";
import { SettingsPage as CinematicSettings } from "./pages/cinematic/SettingsPage";
import { FEATURE_FLAG_NEW_UI, FEATURE_FLAG_DEMO_MODE } from "./services/api-cinematic";

// --- API CONFIG ---
const base =
  (typeof window !== 'undefined' && (window as any).__GATEWAY_URL__) ||
  (typeof document !== 'undefined'
    ? document.querySelector('meta[name="gateway-url"]')?.getAttribute('content') || undefined
    : undefined) ||
  'http://localhost:8080';

function getTenantId() {
  if (typeof window === "undefined") return "demo-org";
  return localStorage.getItem("skysync_tenant_id") || "demo-org";
}

function tenantHeaders(extra: Record<string, string> = {}) {
  return { ...extra, "X-Tenant-Id": getTenantId() };
}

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

type UserRole = "forwarder" | "carrier" | "admin";
type User = {
  email: string;
  token: string;
  role: UserRole;
};

type Toast = { id: string; message: string; type: "success" | "error" | "info" };

// --- Toasts ---
const ToastContext = createContext<{ showToast: (msg: string, type?: Toast["type"]) => void }>({ showToast: () => {} });
const useToast = () => useContext(ToastContext);

const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const showToast = useCallback((message: string, type: Toast["type"] = "info") => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((t) => [...t, { id, message, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4000);
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2">
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              className={`px-4 py-3 rounded-lg shadow-lg backdrop-blur-sm border ${
                t.type === "success"
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                  : t.type === "error"
                  ? "bg-red-50 text-red-700 border-red-200"
                  : "bg-blue-50 text-blue-700 border-blue-200"
              }`}
            >
              <div className="flex items-center gap-2 text-sm font-medium">
                {t.type === "success" && <CheckCircle2 size={16} />}
                {t.type === "error" && <AlertCircle size={16} />}
                {t.type === "info" && <Bell size={16} />}
                {t.message}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
};

// --- Error Boundary ---
class ErrorBoundary extends React.Component<{ children: React.ReactNode }, { hasError: boolean; error: Error | null }> {
  constructor(props: any) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-white flex items-center justify-center p-8 text-[#1A1A1A]">
          <div className="text-center">
            <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
            <h1 className="text-2xl font-bold mb-2">Something went wrong</h1>
            <p className="text-gray-500 mb-4">{this.state.error?.message}</p>
            <button onClick={() => window.location.reload()} className="px-6 py-2 bg-[#1A1A1A] text-white rounded-lg font-medium">
              Reload Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

// --- Idempotency Key ---
function generateIdempotencyKey(): string {
  return `ui-${Date.now()}-${Math.random().toString(36).slice(2, 14)}`;
}

// --- Hash Router ---
type Route =
  | { name: "landing" }
  | { name: "dashboard" }
  | { name: "capacity" }
  | { name: "ai_booking" }
  | { name: "carrier_dashboard" }
  | { name: "bookings" }
  | { name: "booking_detail"; id: string }
  | { name: "booking_workspace" }
  | { name: "lane_intelligence" }
  | { name: "approval_queue" }
  | { name: "fallback_decisions" }
  | { name: "carrier_performance" }
  | { name: "booking_rules_playground" }
  | { name: "trust_compliance" }
  // Carrier-first routes (distinct shell)
  | { name: "carrier_overview" }
  | { name: "carrier_capacity" }
  | { name: "carrier_pricing" }
  | { name: "carrier_inbound_bookings" }
  | { name: "carrier_ops" }
  | { name: "carrier_analytics" }
  | { name: "carrier_finance" }
  | { name: "carrier_integrations" }
  | { name: "carrier_settings" }
  | { name: "tracking" }
  | { name: "analytics" }
  | { name: "ops_console" }
  | { name: "integration_hub" }
  | { name: "tenant_admin" }
  | { name: "workflow_builder" }
  | { name: "usage_metering" }
  | { name: "intelligence" }
  | { name: "pricing" }
  | { name: "admin" }
  | { name: "status" }
  | { name: "reconciliation" }
  | { name: "settings" }
  | { name: "capabilities" };

function parseHash(): Route {
  const raw = (typeof window !== "undefined" && window.location.hash) || "";
  const h = raw.startsWith("#") ? raw.slice(1) : raw;
  const path = h.startsWith("/") ? h : `/${h}`;
  if (path === "" || path === "/") return { name: "landing" }; // Default to Landing Page if root
  if (path.startsWith("/capacity")) return { name: "capacity" };
  if (path.startsWith("/ai-booking")) return { name: "ai_booking" };
  // Back-compat: old carrier route -> carrier overview
  if (path.startsWith("/carrier-dashboard")) return { name: "carrier_overview" };
  if (path.startsWith("/carrier")) {
    // Carrier-first subroutes
    if (path.startsWith("/carrier/overview")) return { name: "carrier_overview" };
    if (path.startsWith("/carrier/capacity")) return { name: "carrier_capacity" };
    if (path.startsWith("/carrier/pricing")) return { name: "carrier_pricing" };
    if (path.startsWith("/carrier/bookings")) return { name: "carrier_inbound_bookings" };
    if (path.startsWith("/carrier/ops")) return { name: "carrier_ops" };
    if (path.startsWith("/carrier/analytics")) return { name: "carrier_analytics" };
    if (path.startsWith("/carrier/finance")) return { name: "carrier_finance" };
    if (path.startsWith("/carrier/integrations")) return { name: "carrier_integrations" };
    if (path.startsWith("/carrier/settings")) return { name: "carrier_settings" };
    // default carrier root
    return { name: "carrier_overview" };
  }
  if (path.startsWith("/carrier-performance")) return { name: "carrier_performance" };
  if (path.startsWith("/bookings/")) {
    const m = path.match(/^\/bookings\/([^/]+)$/);
    if (m) return { name: "booking_detail", id: decodeURIComponent(m[1]) };
  }
  if (path.startsWith("/booking-workspace")) return { name: "booking_workspace" };
  if (path.startsWith("/bookings")) return { name: "bookings" };
  if (path.startsWith("/lane-intelligence")) return { name: "lane_intelligence" };
  if (path.startsWith("/approval-queue")) return { name: "approval_queue" };
  if (path.startsWith("/fallback-decisions")) return { name: "fallback_decisions" };
  if (path.startsWith("/booking-rules")) return { name: "booking_rules_playground" };
  if (path.startsWith("/trust-compliance")) return { name: "trust_compliance" };
  if (path.startsWith("/tracking")) return { name: "tracking" };
  if (path.startsWith("/analytics")) return { name: "analytics" };
  if (path.startsWith("/ops")) return { name: "ops_console" };
  if (path.startsWith("/integrations")) return { name: "integration_hub" };
  if (path.startsWith("/tenant-admin")) return { name: "tenant_admin" };
  if (path.startsWith("/workflow")) return { name: "workflow_builder" };
  if (path.startsWith("/usage")) return { name: "usage_metering" };
  if (path.startsWith("/intelligence")) return { name: "intelligence" };
  if (path.startsWith("/pricing")) return { name: "pricing" };
  if (path.startsWith("/admin")) return { name: "admin" };
  if (path.startsWith("/status")) return { name: "status" };
  if (path.startsWith("/reconciliation")) return { name: "reconciliation" };
  if (path.startsWith("/settings")) return { name: "settings" };
  if (path.startsWith("/capabilities")) return { name: "capabilities" };
  if (path.startsWith("/dashboard")) return { name: "dashboard" };
  
  return { name: "landing" };
}

function navigateHash(path: string) {
  window.location.hash = path;
}

// --- RBAC helpers ---
function inferRoleFromEmail(email: string): UserRole {
  const lower = email.toLowerCase();
  if (lower.includes("platform_admin")) return "admin";
  if (lower.includes("airline_admin")) return "carrier";
  return "forwarder";
}

function canAccess(route: Route, role: UserRole): boolean {
  const name = route.name;
  if (name === "landing") return true;

  // Carrier-first experience: carriers should NOT see forwarder marketplace pages.
  if (role === "carrier") {
    // Allowed carrier pages (carrier shell + shared carrier ops)
    if ([
      "carrier_overview",
      "carrier_capacity",
      "carrier_pricing",
      "carrier_inbound_bookings",
      "approval_queue",
      "carrier_ops",
      "carrier_analytics",
      "carrier_finance",
      "carrier_integrations",
      "carrier_settings",
      "trust_compliance",
      "status",
      "admin",
      "carrier_dashboard",
      "pricing", // Subscription plans page available to all roles
      "ops_console", // Platform operations
      "integration_hub", // Integrations
      "workflow_builder",
      "usage_metering",
      "intelligence",
    ].includes(name)) return true;
    // Everything else is blocked for carrier (no buyer view)
    return false;
  }

  // Pages accessible to all authenticated roles
  if ([
    "dashboard", "capacity", "ai_booking", "bookings", "booking_detail", "tracking", 
    "analytics", "capabilities", "status", "booking_workspace", "lane_intelligence",
    "fallback_decisions", "carrier_performance", "pricing"
  ].includes(name)) {
    return true;
  }
  // Approval queue: Admin + Carrier only
  if (name === "approval_queue") return role === "admin";
  // Trust & Compliance: Admin + Carrier (read-only for carrier)
  if (name === "trust_compliance") return role === "admin";
  // Booking Rules Playground (Demo): Admin only
  if (name === "booking_rules_playground") return role === "admin";
  // Platform pages (Demo)
  if (["ops_console", "integration_hub", "workflow_builder", "usage_metering", "intelligence"].includes(name)) {
    return role === "admin";
  }
  if (name === "tenant_admin") return role === "admin";
  if (name === "carrier_dashboard") return role === "admin";
  if (name === "admin") return role === "admin";
  if (name === "reconciliation" || name === "settings") return role === "admin";
  return false;
}

// --- STRIPE-STYLE NAVIGATION (LIGHT THEME) ---
type NavItem = {
  label: string;
  href?: string;
  roles?: UserRole[];
  children?: { label: string; href: string; description?: string; icon?: React.ReactNode; roles?: UserRole[] }[];
};

const navItems: NavItem[] = [
  {
    label: "Products",
    children: [
      { label: "Search Capacity", href: "/capacity", description: "Find available cargo space", icon: <Search size={20} /> },
      { label: "Rate Search", href: "/bookings", description: "Compare rates across modes", icon: <DollarSign size={20} /> },
      { label: "Shipment Tracking", href: "/tracking", description: "Track your shipments", icon: <Truck size={20} /> },
      { label: "AI Booking", href: "/ai-booking", description: "Chat to book & price", icon: <Sparkles size={20} /> },
      { label: "Booking Workspace", href: "/booking-workspace", description: "Unified booking view", icon: <LayoutGrid size={20} /> },
    ],
  },
  {
    label: "Solutions",
    children: [
      { label: "Capabilities", href: "/capabilities", description: "Platform features", icon: <Globe size={20} /> },
      { label: "Analytics", href: "/analytics", description: "Business intelligence", icon: <BarChart3 size={20} /> },
      { label: "Lane Intelligence", href: "/lane-intelligence", description: "Capacity trends & rate bands", icon: <TrendingUp size={20} /> },
      { label: "Carrier Performance", href: "/carrier-performance", description: "Rankings & SLA compliance", icon: <Plane size={20} /> },
      { label: "Fallback Decisions", href: "/fallback-decisions", description: "Understand booking fallbacks", icon: <ArrowRight size={20} /> },
    ],
  },
  {
    label: "Admin",
    roles: ["admin", "carrier"],
    children: [
      { label: "Carrier Dashboard", href: "/carrier-dashboard", description: "Carrier ops & pricing", icon: <Truck size={20} />, roles: ["carrier", "admin"] },
      { label: "Approval Queue", href: "/approval-queue", description: "Pending approvals & SLA", icon: <Clock size={20} />, roles: ["carrier", "admin"] },
      { label: "Trust & Compliance", href: "/trust-compliance", description: "Audit logs & settlements", icon: <Shield size={20} />, roles: ["carrier", "admin"] },
      { label: "Airline Portal", href: "/admin", description: "Manage capacity", icon: <Plane size={20} />, roles: ["carrier", "admin"] },
      { label: "Reconciliation", href: "/reconciliation", description: "Financial reports", icon: <FileText size={20} />, roles: ["admin"] },
      { label: "System Status", href: "/status", description: "Service health", icon: <Activity size={20} />, roles: ["admin", "carrier"] },
      { label: "Booking Rules", href: "/booking-rules", description: "Simulate rule outcomes", icon: <Settings size={20} />, roles: ["admin"] },
    ],
  },
  { label: "Dashboard", href: "/dashboard" },
];

const carrierNavItems: NavItem[] = [
  { label: "Dashboard", href: "/carrier/overview", roles: ["carrier", "admin"] },
  {
    label: "Commercial",
    roles: ["carrier", "admin"],
    children: [
      { label: "Capacity Management", href: "/carrier/capacity", description: "Publish and monitor capacity", icon: <Box size={20} /> },
      { label: "Pricing & Offers", href: "/carrier/pricing", description: "Yield and offer controls", icon: <DollarSign size={20} /> },
    ],
  },
  {
    label: "Bookings",
    roles: ["carrier", "admin"],
    children: [
      { label: "Inbound Bookings", href: "/carrier/bookings", description: "Manage inbound demand", icon: <Package size={20} /> },
      { label: "Approval Queue", href: "/approval-queue", description: "Approvals & SLA timers", icon: <Clock size={20} />, roles: ["carrier", "admin"] },
    ],
  },
  {
    label: "Operations",
    roles: ["carrier", "admin"],
    children: [
      { label: "Operations Console", href: "/carrier/ops", description: "Health, incidents, exceptions", icon: <Activity size={20} /> },
    ],
  },
  {
    label: "Analytics",
    roles: ["carrier", "admin"],
    children: [
      { label: "Performance & Analytics", href: "/carrier/analytics", description: "SLA, utilization, rankings", icon: <TrendingUp size={20} /> },
    ],
  },
  {
    label: "Finance",
    roles: ["carrier", "admin"],
    children: [
      { label: "Settlement & Finance", href: "/carrier/finance", description: "Reconciliation and settlement", icon: <FileText size={20} /> },
      { label: "Pricing & Plans", href: "/pricing", description: "Subscription plans", icon: <DollarSign size={20} /> },
    ],
  },
  {
    label: "Integrations",
    roles: ["carrier", "admin"],
    children: [
      { label: "Carrier Integrations", href: "/carrier/integrations", description: "Connectors & webhooks", icon: <Globe size={20} /> },
    ],
  },
  {
    label: "Settings",
    roles: ["carrier", "admin"],
    children: [
      { label: "Carrier Settings", href: "/carrier/settings", description: "Preferences and routing", icon: <Settings size={20} /> },
      { label: "System Status", href: "/status", description: "Service health", icon: <Activity size={20} />, roles: ["admin", "carrier"] },
    ],
  },
];

if (FEATURE_FLAG_DEMO_MODE) {
  navItems.push({
    label: "Platform",
    roles: ["admin", "carrier"],
    children: [
      { label: "Ops Console", href: "/ops", description: "Incidents & health", icon: <Activity size={20} />, roles: ["admin", "carrier"] },
      { label: "Integration Hub", href: "/integrations", description: "Connectors & webhooks", icon: <Globe size={20} />, roles: ["admin", "carrier"] },
      { label: "Tenant Admin", href: "/tenant-admin", description: "Org, roles, keys", icon: <Shield size={20} />, roles: ["admin"] },
      { label: "Workflow Builder", href: "/workflow", description: "Approvals & SLAs", icon: <LayoutGrid size={20} />, roles: ["admin", "carrier"] },
      { label: "Usage Metering", href: "/usage", description: "Requests & overage", icon: <BarChart3 size={20} />, roles: ["admin", "carrier"] },
      { label: "Intelligence", href: "/intelligence", description: "Forecasts & anomalies", icon: <TrendingUp size={20} />, roles: ["admin", "carrier"] },
    ],
  });
}

const NavDropdown: React.FC<{ item: NavItem; isOpen: boolean; onToggle: () => void }> = ({ item, isOpen, onToggle }) => {
  if (!item.children) {
    return (
      <button
        onClick={() => navigateHash(item.href || "/dashboard")}
        className="px-4 py-2 text-[15px] font-medium text-gray-600 hover:text-[#1A1A1A] transition-colors"
      >
        {item.label}
      </button>
    );
  }

  return (
    <div className="relative">
      <button
        onClick={onToggle}
        className={`px-4 py-2 text-[15px] font-medium transition-colors flex items-center gap-1 ${
          isOpen ? "text-[#1A1A1A]" : "text-gray-600 hover:text-[#1A1A1A]"
        }`}
      >
        {item.label}
        <ChevronDown size={14} className={`transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`} />
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.15 }}
            className="absolute top-full left-0 mt-2 w-72 bg-white border border-gray-100 rounded-xl shadow-2xl shadow-gray-200/50 overflow-hidden z-50"
          >
            <div className="p-2">
              {item.children.map((child) => (
                <button
                  key={child.href}
                  onClick={() => {
                    navigateHash(child.href);
                    onToggle();
                  }}
                  className="w-full flex items-start gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors text-left group"
                >
                  <div className="p-2 rounded-lg bg-gray-50 text-blue-600 group-hover:bg-blue-50 transition-colors">
                    {child.icon}
                  </div>
                  <div>
                    <div className="text-[14px] font-medium text-[#1A1A1A]">{child.label}</div>
                    {child.description && <div className="text-[12px] text-gray-500 mt-0.5">{child.description}</div>}
                  </div>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const Navigation: React.FC<{
  user: User | null;
  onLogout: () => void;
  onOpenLogin: () => void;
}> = ({ user, onLogout, onOpenLogin }) => {
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const role = user?.role;

  const filteredNavItems = useMemo(() => {
    const source = role === "carrier" ? carrierNavItems : navItems;
    return source
      .map((item) => {
        if (item.roles && (!role || !item.roles.includes(role))) return null;
        if (item.children) {
          const children = item.children.filter((c) => !c.roles || (role && c.roles.includes(role)));
          if (children.length === 0) return null;
          return { ...item, children };
        }
        return item;
      })
      .filter(Boolean) as NavItem[];
  }, [role]);

  useEffect(() => {
    const handleClickOutside = () => {
      setOpenDropdown(null);
      setUserMenuOpen(false);
    };
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, []);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-xl border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center gap-8">
            <button onClick={() => navigateHash("/dashboard")} className="flex items-center gap-2 group">
              <div className="w-8 h-8 bg-[#1A1A1A] rounded-lg flex items-center justify-center text-white">
                {/* @ts-ignore */}
                <iconify-icon icon="solar:box-minimalistic-linear" width="20"></iconify-icon>
              </div>
              <span className="font-bold text-xl tracking-tight text-[#1A1A1A]">SkySync</span>
            </button>

            {/* Desktop Nav */}
            <div className="hidden lg:flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
              {filteredNavItems.map((item) => (
                <NavDropdown
                  key={item.label}
                  item={item}
                  isOpen={openDropdown === item.label}
                  onToggle={() => setOpenDropdown(openDropdown === item.label ? null : item.label)}
                />
              ))}
            </div>
          </div>

          {/* Right Side */}
          <div className="flex items-center gap-4">
            {user ? (
              <div className="relative" onClick={(e) => e.stopPropagation()}>
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-gray-50 hover:bg-gray-100 transition-colors border border-gray-200"
                >
                  <div className="w-7 h-7 rounded-full bg-[#1A1A1A] text-white flex items-center justify-center text-xs font-bold">
                    {user.email.charAt(0).toUpperCase()}
                  </div>
                  <span className="hidden sm:block text-sm text-[#1A1A1A] max-w-[120px] truncate">{user.email.split("@")[0]}</span>
                  <span className="hidden md:block text-xs font-semibold text-blue-600 bg-blue-50 border border-blue-100 px-2 py-0.5 rounded-full capitalize">
                    {user.role}
                  </span>
                  <ChevronDown size={14} className={`text-gray-500 transition-transform ${userMenuOpen ? "rotate-180" : ""}`} />
                </button>
                <AnimatePresence>
                  {userMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 8 }}
                      className="absolute right-0 top-full mt-2 w-56 bg-white border border-gray-100 rounded-xl shadow-2xl shadow-gray-200/50 overflow-hidden"
                    >
                      <div className="p-3 border-b border-gray-100">
                        <div className="text-sm text-[#1A1A1A] font-medium">{user.email}</div>
                        <div className="text-xs text-gray-500 mt-0.5">Logged in</div>
                      </div>
                      <div className="p-2">
                        <button
                          onClick={() => {
                            navigateHash("/settings");
                            setUserMenuOpen(false);
                          }}
                          className="w-full flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-50 text-gray-600 hover:text-[#1A1A1A] transition-colors text-left text-sm"
                        >
                          <Settings size={16} />
                          Settings
                        </button>
                        <button
                          onClick={onLogout}
                          className="w-full flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-red-50 text-gray-600 hover:text-red-600 transition-colors text-left text-sm"
                        >
                          <LogOut size={16} />
                          Sign out
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <button
                onClick={onOpenLogin}
                className="px-5 py-2 bg-[#1A1A1A] text-white text-sm font-medium rounded-full hover:bg-black transition-colors shadow-lg shadow-gray-200"
              >
                Sign in
              </button>
            )}

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 text-gray-600 hover:text-[#1A1A1A] transition-colors"
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden bg-white border-t border-gray-100"
          >
            <div className="px-6 py-4 space-y-1">
              {filteredNavItems.map((item) =>
                item.children ? (
                  <div key={item.label} className="py-2">
                    <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">{item.label}</div>
                    {item.children.map((child) => (
                      <button
                        key={child.href}
                        onClick={() => {
                          navigateHash(child.href);
                          setMobileMenuOpen(false);
                        }}
                        className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-gray-50 text-gray-600 hover:text-[#1A1A1A] transition-colors text-left"
                      >
                        {child.icon}
                        <span>{child.label}</span>
                      </button>
                    ))}
                  </div>
                ) : (
                  <button
                    key={item.label}
                    onClick={() => {
                      navigateHash(item.href || "/");
                      setMobileMenuOpen(false);
                    }}
                    className="w-full px-3 py-2 rounded-lg hover:bg-gray-50 text-gray-600 hover:text-[#1A1A1A] transition-colors text-left"
                  >
                    {item.label}
                  </button>
                )
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

// --- PAGE TRANSITION WRAPPER ---
const pageVariants = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -20 },
};

const PageTransition: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = "" }) => (
  <motion.div
    variants={pageVariants}
    initial="initial"
    animate="animate"
    exit="exit"
    transition={{ duration: 0.3, ease: "easeOut" }}
    className={className}
  >
    {children}
  </motion.div>
);

// --- DASHBOARD PAGE (LIGHT THEME) ---
const DashboardPage: React.FC<{ user: User | null; bookings: Booking[] }> = ({ user, bookings }) => (
  <PageTransition className="min-h-screen pt-24 pb-12 px-6 bg-white text-[#1A1A1A]">
    <div className="max-w-7xl mx-auto">
      <div className="mb-12">
        <h1 className="text-4xl md:text-5xl font-medium tracking-tight text-[#1A1A1A] mb-4">
          Welcome back{user ? `, ${user.email.split("@")[0]}` : ""}
        </h1>
        <p className="text-lg text-gray-500">Your cargo operations at a glance</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        {[
          { label: "Active Shipments", value: "24", change: "+12%", icon: Package },
          { label: "Total Revenue", value: "$2.4M", change: "+8%", icon: DollarSign },
          { label: "Capacity Utilized", value: "78%", change: "+5%", icon: TrendingUp },
          { label: "Bookings Today", value: String(bookings.length), change: "+3", icon: CheckCircle2 },
        ].map((stat, idx) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            className="bg-white border border-gray-200 rounded-2xl p-6 hover:shadow-lg hover:shadow-gray-100 transition-all duration-300"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="p-2 rounded-lg bg-blue-50">
                <stat.icon size={20} className="text-blue-600" />
              </div>
              <span className="text-xs text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full font-medium">{stat.change}</span>
            </div>
            <div className="text-2xl font-bold text-[#1A1A1A] mb-1">{stat.value}</div>
            <div className="text-sm text-gray-500">{stat.label}</div>
          </motion.div>
        ))}
      </div>

      {/* Recent Bookings */}
      <div className="bg-white border border-gray-200 rounded-2xl p-8 shadow-sm">
        <h2 className="text-xl font-bold text-[#1A1A1A] mb-6">Recent Bookings</h2>
        {bookings.length === 0 ? (
          <div className="text-center py-12 text-gray-400">No bookings yet</div>
        ) : (
          <div className="space-y-3">
            {bookings.slice(0, 5).map((booking) => (
              <div
                key={booking.id}
                onClick={() => navigateHash(`/bookings/${booking.id}`)}
                className="flex items-center justify-between p-4 rounded-xl hover:bg-gray-50 cursor-pointer transition-colors border border-transparent hover:border-gray-100"
              >
                <div className="flex items-center gap-4">
                  <div className="p-2 rounded-lg bg-gray-100">
                    <Plane size={18} className="text-[#1A1A1A]" />
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-[#1A1A1A]">{booking.airline_id}</div>
                    <div className="text-xs text-gray-500">{booking.amount_kg} kg</div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                    booking.status === "CONFIRMED"
                      ? "bg-emerald-50 text-emerald-700 border border-emerald-100"
                      : "bg-amber-50 text-amber-700 border border-amber-100"
                  }`}>
                    {booking.status}
                  </span>
                  <ArrowRight size={16} className="text-gray-400" />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  </PageTransition>
);

// --- ANALYTICS PAGE (Placeholder) ---
const AnalyticsPage: React.FC = () => (
  <PageTransition className="min-h-screen pt-24 pb-12 px-6 bg-white text-[#1A1A1A]">
    <div className="max-w-7xl mx-auto space-y-10">
      <div>
        <h1 className="text-4xl md:text-5xl font-medium tracking-tight text-[#1A1A1A] mb-3">Analytics</h1>
        <p className="text-lg text-gray-500">Operational performance, pricing trends, and shipment health.</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { label: "On-time performance", value: "97.4%", delta: "+1.1%" },
          { label: "Avg. rate (kg)", value: "$1.42", delta: "-0.3%" },
          { label: "Carbon intensity", value: "0.41 kg CO₂e/kg", delta: "-2.5%" },
        ].map((kpi, idx) => (
          <div key={idx} className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm hover:shadow-lg hover:shadow-gray-100 transition-all">
            <div className="text-sm text-gray-500 font-medium mb-2">{kpi.label}</div>
            <div className="text-2xl font-bold text-[#1A1A1A]">{kpi.value}</div>
            <div className={`text-xs font-semibold mt-2 ${kpi.delta.startsWith('-') ? 'text-red-600' : 'text-emerald-600'}`}>{kpi.delta} vs last 30d</div>
          </div>
        ))}
      </div>

      {/* Freight Index Widget */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
        <div className="lg:col-span-2 bg-white border border-gray-200 rounded-2xl p-8 shadow-sm">
          <h2 className="text-xl font-bold text-[#1A1A1A] mb-4">Top Lanes</h2>
          <div className="space-y-3">
            {[
              { lane: "DEL → LHR", rate: "$1.38/kg", transit: "3.2d", change: "+2.1%" },
              { lane: "SIN → JFK", rate: "$2.04/kg", transit: "4.8d", change: "-0.4%" },
              { lane: "HKG → FRA", rate: "$1.55/kg", transit: "3.9d", change: "+1.3%" },
            ].map((lane, i) => (
              <div key={i} className="flex items-center justify-between p-4 border border-gray-100 rounded-xl bg-gray-50 hover:bg-white transition-colors">
                <div>
                  <div className="text-sm font-semibold text-[#1A1A1A]">{lane.lane}</div>
                  <div className="text-xs text-gray-500">Transit {lane.transit}</div>
                </div>
                <div className="text-right">
                  <div className="text-lg font-bold text-[#1A1A1A]">{lane.rate}</div>
                  <div className={`text-xs font-semibold ${lane.change.startsWith('-') ? 'text-red-600' : 'text-emerald-600'}`}>{lane.change}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
        <FreightIndexWidget />
      </div>
    </div>
  </PageTransition>
);

// --- SEARCH CAPACITY INLINE (LIGHT THEME) ---
const SearchCapacityInline: React.FC<{
  onBook: (flight: { flight_id: string; airline_id: string; flight_number: string; available_kg: number }, amount: number) => void;
  showToast: (msg: string, type?: Toast["type"]) => void;
}> = ({ onBook, showToast }) => {
  const [origin, setOrigin] = useState("BLR");
  const [destination, setDestination] = useState("LHR");
  const [flights, setFlights] = useState<Flight[]>([]);
  const [loading, setLoading] = useState(false);
  const [bookingFlight, setBookingFlight] = useState<Flight | null>(null);
  const [bookingAmount, setBookingAmount] = useState(500);
  const [message, setMessage] = useState<string | null>(null);

  const search = async () => {
    setLoading(true);
    setMessage(null);
    try {
      const res = await fetch(`${base}/search?origin=${origin}&destination=${destination}`, {
        headers: tenantHeaders(),
      });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          setFlights(data);
        } else {
          // fallback mock data if empty
          const mock: Flight[] = [
            {
              flight_id: "MOCK-001",
              airline_id: "ALPHA",
              flight_number: "AS 101",
              origin,
              destination,
              departure_time: new Date().toISOString(),
              available_kg: 1200,
            },
            {
              flight_id: "MOCK-002",
              airline_id: "BRAVO",
              flight_number: "BR 202",
              origin,
              destination,
              departure_time: new Date(Date.now() + 6 * 3600 * 1000).toISOString(),
              available_kg: 850,
            },
          ];
          setFlights(mock);
          setMessage("No live results. Showing sample availability instead.");
        }
      } else {
        setMessage("Search failed. Showing sample availability.");
        setFlights([
          {
            flight_id: "MOCK-003",
            airline_id: "CHARLIE",
            flight_number: "CH 303",
            origin,
            destination,
            departure_time: new Date().toISOString(),
            available_kg: 640,
          },
        ]);
      }
    } catch (err) {
      setMessage("Network issue. Showing sample availability.");
      setFlights([
        {
          flight_id: "MOCK-004",
          airline_id: "ALPHA",
          flight_number: "AS 404",
          origin,
          destination,
          departure_time: new Date().toISOString(),
          available_kg: 500,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      {/* Search Form */}
      <div className="bg-white border border-gray-200 rounded-2xl p-8 mb-8 shadow-sm">
        <div className="flex flex-wrap gap-4 items-end">
          <div className="flex-1 min-w-[120px]">
            <label className="block text-sm font-medium text-gray-700 mb-2">Origin</label>
            <input
              type="text"
              value={origin}
              onChange={(e) => setOrigin(e.target.value.toUpperCase())}
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-[#1A1A1A] focus:outline-none focus:border-[#1A1A1A] focus:ring-1 focus:ring-[#1A1A1A] transition-colors"
              maxLength={3}
            />
          </div>
          <div className="flex-1 min-w-[120px]">
            <label className="block text-sm font-medium text-gray-700 mb-2">Destination</label>
            <input
              type="text"
              value={destination}
              onChange={(e) => setDestination(e.target.value.toUpperCase())}
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-[#1A1A1A] focus:outline-none focus:border-[#1A1A1A] focus:ring-1 focus:ring-[#1A1A1A] transition-colors"
              maxLength={3}
            />
          </div>
          <button
            onClick={search}
            disabled={loading}
            className="px-8 py-3 bg-[#1A1A1A] text-white font-medium rounded-xl hover:bg-black disabled:opacity-50 transition-colors flex items-center gap-2 shadow-lg shadow-gray-200"
          >
            <Search size={18} />
            {loading ? "Searching..." : "Search"}
          </button>
        </div>
      </div>

      {/* Results */}
      {flights.length > 0 && (
        <div className="space-y-4">
          {flights.map((flight) => (
            <div
              key={flight.flight_id}
              className="bg-white border border-gray-200 rounded-2xl p-6 hover:shadow-lg hover:shadow-gray-100 transition-all duration-300"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-6">
                  <div className="p-3 rounded-xl bg-blue-50">
                    <Plane size={24} className="text-blue-600" />
                  </div>
                  <div>
                    <div className="text-lg font-bold text-[#1A1A1A]">{flight.airline_id} {flight.flight_number}</div>
                    <div className="text-sm text-gray-500 font-medium">
                      {flight.origin} → {flight.destination}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-lg font-bold text-[#1A1A1A]">{flight.available_kg} kg</div>
                  <div className="text-sm text-emerald-600 font-medium bg-emerald-50 px-2 py-0.5 rounded-full inline-block">available</div>
                </div>
                <button
                  onClick={() => setBookingFlight(flight)}
                  className="px-6 py-2.5 bg-blue-600 text-white font-medium rounded-xl hover:bg-blue-700 transition-colors shadow-lg shadow-blue-100"
                >
                  Book
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
      {message && <div className="mt-4 text-sm text-amber-700 bg-amber-50 border border-amber-100 rounded-xl px-4 py-3">{message}</div>}

      {/* Booking Modal */}
      <AnimatePresence>
        {bookingFlight && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 backdrop-blur-sm p-4"
            onClick={() => setBookingFlight(null)}
          >
            <motion.div
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md bg-white border border-gray-100 rounded-2xl p-8 shadow-2xl"
            >
              <h2 className="text-xl font-bold text-[#1A1A1A] mb-6">Confirm Booking</h2>
              <div className="mb-4 bg-gray-50 p-4 rounded-xl">
                <div className="text-sm text-gray-500 mb-1">Flight</div>
                <div className="font-semibold text-[#1A1A1A]">{bookingFlight.airline_id} {bookingFlight.flight_number}</div>
              </div>
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">Amount (kg)</label>
                <input
                  type="number"
                  value={bookingAmount}
                  onChange={(e) => setBookingAmount(Number(e.target.value))}
                  max={bookingFlight.available_kg}
                  className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl text-[#1A1A1A] focus:outline-none focus:border-[#1A1A1A] focus:ring-1 focus:ring-[#1A1A1A] transition-colors"
                />
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => setBookingFlight(null)}
                  className="flex-1 py-3 bg-gray-100 text-gray-700 font-medium rounded-xl hover:bg-gray-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    onBook(bookingFlight, bookingAmount);
                    setBookingFlight(null);
                  }}
                  className="flex-1 py-3 bg-[#1A1A1A] text-white font-medium rounded-xl hover:bg-black transition-colors shadow-lg"
                >
                  Confirm
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// --- BOOKING DETAIL PAGE (LIGHT THEME) ---
const BookingDetailPage: React.FC<{ id: string; showToast: (msg: string, type?: Toast["type"]) => void; bookings?: Booking[] }> = ({ id, showToast, bookings = [] }) => {
  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      
      // Check if this is a demo booking (stored locally, not in backend)
      if (id.startsWith('demo-booking-')) {
        const demoBooking = bookings.find(b => b.id === id);
        if (demoBooking) {
          setBooking(demoBooking);
        }
        setLoading(false);
        return;
      }
      
      try {
        const res = await fetch(`${base}/bookings/${id}`, { headers: tenantHeaders() });
        if (res.ok) {
          setBooking(await res.json());
        } else {
          // Try to find in local bookings as fallback
          const localBooking = bookings.find(b => b.id === id);
          if (localBooking) {
            setBooking(localBooking);
          } else {
            showToast("Booking not found", "error");
          }
        }
      } catch (err) {
        // Try to find in local bookings as fallback
        const localBooking = bookings.find(b => b.id === id);
        if (localBooking) {
          setBooking(localBooking);
        } else {
          showToast("Failed to load booking", "error");
        }
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id, bookings]);

  if (loading) {
    return (
      <PageTransition className="min-h-screen pt-24 pb-12 px-6 flex items-center justify-center bg-white">
        <div className="w-8 h-8 border-2 border-[#1A1A1A]/30 border-t-[#1A1A1A] rounded-full animate-spin" />
      </PageTransition>
    );
  }

  if (!booking) {
    return (
      <PageTransition className="min-h-screen pt-24 pb-12 px-6 bg-white">
        <div className="max-w-4xl mx-auto text-center">
          <AlertCircle size={48} className="text-red-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-[#1A1A1A] mb-2">Booking Not Found</h1>
          <button onClick={() => navigateHash("/bookings")} className="text-blue-600 hover:underline">
            Back to bookings
          </button>
        </div>
      </PageTransition>
    );
  }

  const timeline = mapBookingToTimeline({ status: booking.status, created_at: booking.created_at });

  return (
    <PageTransition className="min-h-screen pt-24 pb-12 px-6 bg-white text-[#1A1A1A]">
      <div className="max-w-4xl mx-auto">
        <button onClick={() => navigateHash("/bookings")} className="flex items-center gap-2 text-gray-500 hover:text-[#1A1A1A] mb-8 transition-colors">
          <ArrowRight size={16} className="rotate-180" />
          Back to bookings
        </button>

        <div className="bg-white border border-gray-200 rounded-2xl p-8 mb-8 shadow-sm">
          <div className="flex items-start justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold text-[#1A1A1A] mb-2">Booking #{booking.id.slice(0, 8)}</h1>
              <p className="text-gray-500">{booking.airline_id} • {booking.amount_kg} kg</p>
            </div>
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${
              booking.status === "CONFIRMED"
                ? "bg-emerald-50 text-emerald-700 border border-emerald-100"
                : "bg-amber-50 text-amber-700 border border-amber-100"
            }`}>
              {booking.status}
            </span>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <div className="text-xs text-gray-500 mb-1">Flight ID</div>
              <div className="text-sm font-mono text-[#1A1A1A] bg-gray-50 px-2 py-1 rounded">{booking.flight_id.slice(0, 8)}...</div>
            </div>
            <div>
              <div className="text-xs text-gray-500 mb-1">Airline</div>
              <div className="text-sm font-semibold text-[#1A1A1A]">{booking.airline_id}</div>
            </div>
            <div>
              <div className="text-xs text-gray-500 mb-1">Weight</div>
              <div className="text-sm font-semibold text-[#1A1A1A]">{booking.amount_kg} kg</div>
            </div>
            <div>
              <div className="text-xs text-gray-500 mb-1">Created</div>
              <div className="text-sm font-semibold text-[#1A1A1A]">{booking.created_at ? new Date(booking.created_at).toLocaleDateString() : "N/A"}</div>
            </div>
          </div>
        </div>

        <ShipmentTimeline steps={timeline} />
      </div>
    </PageTransition>
  );
};

// --- MAIN APP ---
export default function App() {
  const [route, setRoute] = useState<Route>(parseHash());
  const [user, setUser] = useState<User | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
    if (typeof window !== "undefined" && !localStorage.getItem("skysync_tenant_id")) {
      localStorage.setItem("skysync_tenant_id", "demo-org");
    }
  }, []);

  // Hash change listener
  useEffect(() => {
    const onHashChange = () => setRoute(parseHash());
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  // Persistent auth
  useEffect(() => {
    const saved = sessionStorage.getItem("skysync_user");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (!parsed.role) {
          parsed.role = inferRoleFromEmail(parsed.email || "");
        }
        setUser(parsed);
        // If logged in and on landing, go to dashboard
        if (route.name === "landing") navigateHash("/dashboard");
      } catch {}
    }
  }, []);

  useEffect(() => {
    if (user) {
      sessionStorage.setItem("skysync_user", JSON.stringify(user));
    } else {
      sessionStorage.removeItem("skysync_user");
    }
  }, [user]);

  // Load bookings
  useEffect(() => {
    if (!user) return;
    const loadBookings = async () => {
      try {
        const res = await fetch(`${base}/bookings?limit=25&offset=0`, { headers: tenantHeaders() });
        if (res.ok) {
          const data = await res.json();
          setBookings(Array.isArray(data) ? data : []);
        }
      } catch {}
    };
    loadBookings();
    const interval = setInterval(loadBookings, 30000);
    return () => clearInterval(interval);
  }, [user]);

  const handleLogin = async (email: string, password: string, role?: UserRole) => {
    setLoginError("");
    setLoginLoading(true);
    try {
      const res = await fetch(`${base}/auth/login`, {
        method: "POST",
        headers: tenantHeaders({ "Content-Type": "application/json" }),
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (res.ok && data.token) {
        // Use explicitly selected role, or infer from email as fallback
        const userRole = role || inferRoleFromEmail(email);
        setUser({ email, token: data.token, role: userRole });
        setLoginModalOpen(false);
        showToast(`Signed in as ${userRole}`, "success");
        // Role-based landing
        navigateHash(userRole === "carrier" ? "/carrier/overview" : "/dashboard");
      } else {
        setLoginError(data.error || "Login failed");
      }
    } catch (err: any) {
      setLoginError("Network error");
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = () => {
    setUser(null);
    showToast("Signed out", "info");
    navigateHash("/");
  };

  const handleBook = async (
    flight: { flight_id: string; airline_id: string; flight_number: string; available_kg: number },
    amount: number
  ) => {
    if (!user) {
      showToast("Please sign in to book", "error");
      setLoginModalOpen(true);
      return;
    }
    
    // Handle mock/demo bookings locally (for demo mode when backend unavailable)
    const isMockFlight = flight.flight_id?.startsWith('mock-') || flight.flight_id?.startsWith('MOCK-');
    if (isMockFlight) {
      const mockBooking: Booking = {
        id: `demo-booking-${Date.now()}`,
        flight_id: flight.flight_id,
        airline_id: flight.airline_id,
        amount_kg: amount,
        status: "CONFIRMED",
        idempotency_key: generateIdempotencyKey(),
        created_at: new Date().toISOString(),
      };
      showToast("Demo booking confirmed!", "success");
      setBookings((b) => [mockBooking, ...b]);
      navigateHash(`/bookings/${mockBooking.id}`);
      return;
    }
    
    try {
      const idkKey = generateIdempotencyKey();
      const res = await fetch(`${base}/bookings`, {
        method: "POST",
        headers: tenantHeaders({
          "Content-Type": "application/json",
          "Idempotency-Key": idkKey,
          Authorization: `Bearer ${user.token}`,
        }),
        body: JSON.stringify({
          flight_id: flight.flight_id,
          airline_id: flight.airline_id,
          amount_kg: amount,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        showToast("Booking confirmed!", "success");
        setBookings((b) => [data, ...b]);
        navigateHash(`/bookings/${data.id}`);
      } else {
        showToast(data.error || "Booking failed", "error");
      }
    } catch (err: any) {
      showToast("Network error", "error");
    }
  };

  // If not logged in, always show landing page unless strictly on public route?
  // Actually, standard SaaS pattern: '/' is Landing. '/app' is App.
  // Here we use hash routing. '' or '#/' -> Landing.
  // Other routes -> If !user, redirect to Landing or show login modal.
  
  if (!user && route.name === "landing") {
    return <LandingPage onLogin={handleLogin} loginError={loginError} loginLoading={loginLoading} />;
  }

  // If trying to access protected route without user
  if (!user && route.name !== "landing") {
    // Show landing with login modal open? Or just landing.
    // Let's default to Landing Page but maybe trigger login modal if deep linking?
    // Simpler: Just show Landing Page.
    return <LandingPage onLogin={handleLogin} loginError={loginError} loginLoading={loginLoading} />;
  }

  // RBAC: block if user's role cannot access this route
  if (user && !canAccess(route, user.role)) {
    // Role-specific accounts should never see blocked pages; silently redirect to their home.
    navigateHash(user.role === "carrier" ? "/carrier/overview" : "/dashboard");
    return null;
  }

  return (
    <div className="min-h-screen bg-white text-[#1A1A1A] font-sans selection:bg-black selection:text-white">
      {/* Navigation */}
      <Navigation user={user!} onLogout={handleLogout} onOpenLogin={() => setLoginModalOpen(true)} />

      {FEATURE_FLAG_DEMO_MODE && (
        <div className="relative z-20 bg-amber-50 border-b border-amber-100 text-amber-800 text-sm py-2 px-6 text-center">
          Demo Mode: Data is mocked for preview. Set FEATURE_FLAG_DEMO_MODE=false to hide.
        </div>
      )}

      {/* Page Content */}
      <div className="relative z-10">
        <AnimatePresence mode="wait">
          {/* Carrier-first pages */}
          {route.name === "carrier_overview" && (
            <PageTransition key="carrier-overview" className="min-h-screen">
              <CarrierOverviewDashboardPage />
            </PageTransition>
          )}
          {route.name === "carrier_capacity" && (
            <PageTransition key="carrier-capacity" className="min-h-screen">
              <CarrierCapacityManagementPage />
            </PageTransition>
          )}
          {route.name === "carrier_pricing" && (
            <PageTransition key="carrier-pricing" className="min-h-screen">
              <CarrierPricingOffersPage />
            </PageTransition>
          )}
          {route.name === "carrier_inbound_bookings" && (
            <PageTransition key="carrier-bookings" className="min-h-screen">
              <CarrierInboundBookingsPage />
            </PageTransition>
          )}
          {route.name === "carrier_ops" && (
            <PageTransition key="carrier-ops" className="min-h-screen pt-24">
              <div className="max-w-7xl mx-auto px-6">
                <h1 className="text-4xl font-bold text-red-600">CARRIER OPS TEST - THIS SHOULD APPEAR</h1>
                <OperationsConsolePage />
              </div>
            </PageTransition>
          )}
          {route.name === "carrier_analytics" && (
            <PageTransition key="carrier-analytics" className="min-h-screen">
              <CarrierPerformancePage />
            </PageTransition>
          )}
          {route.name === "carrier_finance" && (
            <PageTransition key="carrier-finance" className="min-h-screen">
              <CarrierSettlementFinancePage />
            </PageTransition>
          )}
          {route.name === "carrier_integrations" && (
            <PageTransition key="carrier-integrations" className="min-h-screen">
              <CarrierIntegrationsPage />
            </PageTransition>
          )}
          {route.name === "carrier_settings" && (
            <PageTransition key="carrier-settings" className="min-h-screen">
              <CarrierSettingsPage />
            </PageTransition>
          )}

          {route.name === "dashboard" && <DashboardPage key="dashboard" user={user!} bookings={bookings} />}
          {route.name === "capacity" && (
            <PageTransition key="capacity" className="min-h-screen pt-24">
              <div className="max-w-7xl mx-auto px-6">
                <div className="mb-8">
                  <h1 className="text-4xl md:text-5xl font-medium tracking-tight text-[#1A1A1A] mb-4">Search Capacity</h1>
                  <p className="text-lg text-gray-500">Find available cargo space across our network</p>
                </div>
                <SearchCapacityInline onBook={handleBook} showToast={showToast} />
              </div>
            </PageTransition>
          )}
          {route.name === "ai_booking" && (
            <PageTransition key="ai-booking" className="min-h-screen pt-24 pb-12">
              <div className="max-w-7xl mx-auto px-6 space-y-6">
                <div>
                  <h1 className="text-4xl md:text-5xl font-medium tracking-tight text-[#1A1A1A] mb-3">
                    AI Booking Copilot
                  </h1>
                  <p className="text-lg text-gray-500">
                    Describe your shipment in plain English. We’ll search, price, and book for you.
                  </p>
                </div>
                <AIChatBooking onBook={handleBook} showToast={showToast} userRole={user!.role} />
              </div>
            </PageTransition>
          )}
          {route.name === "bookings" && (
            <PageTransition key="bookings" className="min-h-screen pt-24">
              <div className="max-w-7xl mx-auto px-6">
                <RateSearchBookingView onToast={showToast} onNavigate={navigateHash} />
              </div>
            </PageTransition>
          )}
          {route.name === "booking_detail" && <BookingDetailPage key={`booking-${route.id}`} id={route.id} showToast={showToast} bookings={bookings} />}
          {route.name === "tracking" && (
            <PageTransition key="tracking" className="min-h-screen pt-24">
              <div className="max-w-7xl mx-auto px-6">
                <h1 className="text-4xl md:text-5xl font-medium tracking-tight text-[#1A1A1A] mb-4">Shipment Tracking</h1>
                <p className="text-lg text-gray-500 mb-8">Track your shipments in real-time</p>
                <div className="bg-white border border-gray-200 rounded-2xl p-12 text-center shadow-sm">
                  <Truck size={48} className="text-blue-600 mx-auto mb-4" />
                  <h2 className="text-xl font-bold text-[#1A1A1A] mb-2">Tracking Module</h2>
                  <p className="text-gray-500">Enter your booking ID to track status</p>
                </div>
              </div>
            </PageTransition>
          )}
          {route.name === "analytics" && <AnalyticsPage key="analytics" />}
          {route.name === "booking_workspace" && (
            <PageTransition key="booking-workspace" className="min-h-screen">
              <AdvancedBookingWorkspace />
            </PageTransition>
          )}
          {route.name === "lane_intelligence" && (
            <PageTransition key="lane-intelligence" className="min-h-screen">
              <LaneIntelligencePage />
            </PageTransition>
          )}
          {route.name === "approval_queue" && (
            <PageTransition key="approval-queue" className="min-h-screen">
              <ApprovalQueuePage />
            </PageTransition>
          )}
          {route.name === "fallback_decisions" && (
            <PageTransition key="fallback-decisions" className="min-h-screen">
              <FallbackViewerPage />
            </PageTransition>
          )}
          {route.name === "carrier_performance" && (
            <PageTransition key="carrier-performance" className="min-h-screen">
              <CarrierPerformancePage />
            </PageTransition>
          )}
          {route.name === "booking_rules_playground" && (
            <PageTransition key="booking-rules" className="min-h-screen">
              <BookingRulesPlayground />
            </PageTransition>
          )}
          {route.name === "trust_compliance" && (
            <PageTransition key="trust-compliance" className="min-h-screen">
              <TrustCompliancePage userRole={user!.role} />
            </PageTransition>
          )}
          {route.name === "capabilities" && (
            <PageTransition key="capabilities" className="min-h-screen pt-16">
              <CapabilitiesPage />
            </PageTransition>
          )}
          {route.name === "ops_console" && (
            <PageTransition key="ops" className="min-h-screen pt-16">
              <OperationsConsolePage />
            </PageTransition>
          )}
          {route.name === "integration_hub" && (
            <PageTransition key="integrations" className="min-h-screen pt-16">
              <IntegrationHubPage />
            </PageTransition>
          )}
          {route.name === "tenant_admin" && (
            <PageTransition key="tenant-admin" className="min-h-screen pt-16">
              <TenantAdminPage />
            </PageTransition>
          )}
          {route.name === "workflow_builder" && (
            <PageTransition key="workflow" className="min-h-screen pt-16">
              <WorkflowBuilderPage />
            </PageTransition>
          )}
          {route.name === "usage_metering" && (
            <PageTransition key="usage" className="min-h-screen pt-16">
              <UsageMeteringPage />
            </PageTransition>
          )}
          {route.name === "intelligence" && (
            <PageTransition key="intelligence" className="min-h-screen pt-16">
              <IntelligencePage />
            </PageTransition>
          )}
          {route.name === "pricing" && (
            <PageTransition key="pricing" className="min-h-screen">
              <PricingPage />
            </PageTransition>
          )}
          {route.name === "admin" && (
            <PageTransition key="admin" className="min-h-screen pt-24">
              <div className="max-w-7xl mx-auto px-6">
                <h1 className="text-4xl md:text-5xl font-medium tracking-tight text-[#1A1A1A] mb-4">Airline Administration</h1>
                <p className="text-lg text-gray-500">Manage capacity and bookings</p>
              </div>
            </PageTransition>
          )}
          {route.name === "carrier_dashboard" && (
            <PageTransition key="carrier" className="min-h-screen pt-16">
              <CarrierDashboardPage userEmail={user!.email} />
            </PageTransition>
          )}
          {route.name === "reconciliation" && (
            <PageTransition key="reconciliation" className="min-h-screen pt-24">
              <div className="max-w-7xl mx-auto px-6">
                <h1 className="text-4xl md:text-5xl font-medium tracking-tight text-[#1A1A1A] mb-4">Reconciliation</h1>
                <p className="text-lg text-gray-500">Financial reports and settlement</p>
              </div>
            </PageTransition>
          )}
          {route.name === "status" && (
            <PageTransition key="status" className="min-h-screen pt-24">
              <div className="max-w-7xl mx-auto px-6">
                <h1 className="text-4xl md:text-5xl font-medium tracking-tight text-[#1A1A1A] mb-4">System Status</h1>
                <p className="text-lg text-gray-500">Service health monitoring</p>
              </div>
            </PageTransition>
          )}
          {route.name === "settings" && (
            <PageTransition key="settings" className="min-h-screen pt-24">
              <div className="max-w-7xl mx-auto px-6">
                <h1 className="text-4xl md:text-5xl font-medium tracking-tight text-[#1A1A1A] mb-4">Settings</h1>
                <p className="text-lg text-gray-500">Configure your preferences</p>
              </div>
            </PageTransition>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

const rootElement = document.getElementById("root");
if (rootElement) {
  createRoot(rootElement).render(
    <ErrorBoundary>
      <ToastProvider>
        <App />
      </ToastProvider>
    </ErrorBoundary>
  );
}
