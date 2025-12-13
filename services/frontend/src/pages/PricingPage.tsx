/**
 * Pricing & Plans Page
 * Stripe-inspired pricing page with subscription tiers
 * Pro users get: fastest/cheapest booking priority, priority slots, premium support
 */

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  Check,
  Zap,
  Crown,
  Building2,
  Rocket,
  Clock,
  DollarSign,
  Shield,
  Headphones,
  BarChart3,
  Globe,
  Users,
  Sparkles,
  ArrowRight,
  Star,
} from "lucide-react";

type BillingCycle = "monthly" | "annual";

type PlanFeature = {
  text: string;
  included: boolean;
  highlight?: boolean;
};

type Plan = {
  id: string;
  name: string;
  description: string;
  monthlyPrice: number;
  annualPrice: number;
  icon: React.ReactNode;
  features: PlanFeature[];
  cta: string;
  popular?: boolean;
  enterprise?: boolean;
};

const plans: Plan[] = [
  {
    id: "starter",
    name: "Starter",
    description: "For small forwarders getting started with air cargo",
    monthlyPrice: 0,
    annualPrice: 0,
    icon: <Rocket size={24} className="text-gray-600" />,
    cta: "Get Started Free",
    features: [
      { text: "Up to 50 bookings/month", included: true },
      { text: "Standard search & booking", included: true },
      { text: "Email support", included: true },
      { text: "Basic analytics dashboard", included: true },
      { text: "Single user account", included: true },
      { text: "Priority booking slots", included: false },
      { text: "AI-powered recommendations", included: false },
      { text: "Dedicated account manager", included: false },
    ],
  },
  {
    id: "pro",
    name: "Pro",
    description: "For growing businesses that need priority access",
    monthlyPrice: 299,
    annualPrice: 249,
    icon: <Zap size={24} className="text-blue-600" />,
    cta: "Start Pro Trial",
    popular: true,
    features: [
      { text: "Unlimited bookings", included: true, highlight: true },
      { text: "Priority booking slots", included: true, highlight: true },
      { text: "Fastest & cheapest routing AI", included: true, highlight: true },
      { text: "Advanced analytics & insights", included: true },
      { text: "Up to 10 team members", included: true },
      { text: "Priority email & chat support", included: true },
      { text: "API access (1,000 calls/day)", included: true },
      { text: "Custom integrations", included: false },
    ],
  },
  {
    id: "business",
    name: "Business",
    description: "For established forwarders with high-volume needs",
    monthlyPrice: 799,
    annualPrice: 649,
    icon: <Crown size={24} className="text-amber-500" />,
    cta: "Start Business Trial",
    features: [
      { text: "Everything in Pro", included: true },
      { text: "Guaranteed capacity holds", included: true, highlight: true },
      { text: "First-access to new routes", included: true, highlight: true },
      { text: "Bulk booking discounts (5-15%)", included: true, highlight: true },
      { text: "Unlimited team members", included: true },
      { text: "24/7 phone support", included: true },
      { text: "API access (unlimited)", included: true },
      { text: "Custom rate negotiations", included: true },
    ],
  },
  {
    id: "enterprise",
    name: "Enterprise",
    description: "Custom solutions for large-scale operations",
    monthlyPrice: 0,
    annualPrice: 0,
    icon: <Building2 size={24} className="text-purple-600" />,
    cta: "Contact Sales",
    enterprise: true,
    features: [
      { text: "Everything in Business", included: true },
      { text: "Dedicated capacity allocation", included: true, highlight: true },
      { text: "White-label platform option", included: true, highlight: true },
      { text: "Custom SLA guarantees", included: true, highlight: true },
      { text: "On-premise deployment option", included: true },
      { text: "Dedicated success manager", included: true },
      { text: "Custom integrations & APIs", included: true },
      { text: "Volume-based pricing", included: true },
    ],
  },
];

const proFeatures = [
  {
    icon: <Clock size={20} />,
    title: "Priority Booking Slots",
    description: "Get first access to high-demand routes and peak season capacity before standard users.",
  },
  {
    icon: <DollarSign size={20} />,
    title: "Cheapest Route AI",
    description: "Our AI analyzes real-time rates across 50+ carriers to find you the lowest prices automatically.",
  },
  {
    icon: <Zap size={20} />,
    title: "Fastest Routing",
    description: "Optimized routing algorithms prioritize speed when you need urgent shipments delivered.",
  },
  {
    icon: <BarChart3 size={20} />,
    title: "Advanced Analytics",
    description: "Deep insights into your shipping patterns, cost trends, and optimization opportunities.",
  },
  {
    icon: <Shield size={20} />,
    title: "Guaranteed Holds",
    description: "Lock in capacity with guaranteed holds up to 72 hours before competitors can book.",
  },
  {
    icon: <Headphones size={20} />,
    title: "Priority Support",
    description: "Skip the queue with dedicated support channels and faster response times.",
  },
];

const testimonials = [
  {
    quote: "Switching to Pro saved us 23% on average shipping costs. The AI routing is incredible.",
    author: "Sarah Chen",
    role: "Operations Director",
    company: "GlobalFreight Co.",
  },
  {
    quote: "The priority booking slots during peak season are worth every penny. We never miss capacity.",
    author: "Marcus Weber",
    role: "CEO",
    company: "Weber Logistics",
  },
  {
    quote: "Enterprise-level features at a fraction of what we paid our previous platform.",
    author: "Priya Sharma",
    role: "Supply Chain Manager",
    company: "TechShip India",
  },
];

export const PricingPage: React.FC = () => {
  const [billing, setBilling] = useState<BillingCycle>("annual");

  const getPrice = (plan: Plan) => {
    if (plan.enterprise) return "Custom";
    if (plan.monthlyPrice === 0) return "Free";
    return billing === "annual" ? plan.annualPrice : plan.monthlyPrice;
  };

  const getSavings = (plan: Plan) => {
    if (plan.enterprise || plan.monthlyPrice === 0) return null;
    const savings = (plan.monthlyPrice - plan.annualPrice) * 12;
    return savings;
  };

  return (
    <div className="min-h-screen pt-24 pb-16 px-6 bg-white text-[#1A1A1A]">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-16"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-700 rounded-full text-sm font-medium mb-6">
            <Sparkles size={16} />
            Save 20% with annual billing
          </div>
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-[#1A1A1A] mb-4">
            Simple, transparent pricing
          </h1>
          <p className="text-xl text-gray-500 max-w-2xl mx-auto mb-8">
            Choose the plan that fits your business. Upgrade anytime as you grow.
            All plans include a 14-day free trial.
          </p>

          {/* Billing Toggle */}
          <div className="inline-flex items-center gap-4 bg-gray-100 rounded-full p-1.5">
            <button
              onClick={() => setBilling("monthly")}
              className={`px-6 py-2.5 rounded-full text-sm font-semibold transition-all ${
                billing === "monthly"
                  ? "bg-white text-[#1A1A1A] shadow-sm"
                  : "text-gray-600 hover:text-[#1A1A1A]"
              }`}
            >
              Monthly
            </button>
            <button
              onClick={() => setBilling("annual")}
              className={`px-6 py-2.5 rounded-full text-sm font-semibold transition-all flex items-center gap-2 ${
                billing === "annual"
                  ? "bg-white text-[#1A1A1A] shadow-sm"
                  : "text-gray-600 hover:text-[#1A1A1A]"
              }`}
            >
              Annual
              <span className="px-2 py-0.5 bg-emerald-100 text-emerald-700 text-xs font-bold rounded-full">
                -20%
              </span>
            </button>
          </div>
        </motion.div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-20">
          {plans.map((plan, idx) => (
            <motion.div
              key={plan.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              className={`relative rounded-2xl p-6 ${
                plan.popular
                  ? "bg-[#1A1A1A] text-white ring-2 ring-[#1A1A1A] shadow-xl"
                  : "bg-white border border-gray-200 shadow-sm"
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <div className="px-4 py-1 bg-blue-600 text-white text-xs font-bold rounded-full flex items-center gap-1">
                    <Star size={12} fill="white" />
                    Most Popular
                  </div>
                </div>
              )}

              <div className="mb-6">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 ${
                  plan.popular ? "bg-white/10" : "bg-gray-100"
                }`}>
                  {plan.icon}
                </div>
                <h3 className={`text-xl font-bold mb-2 ${plan.popular ? "text-white" : "text-[#1A1A1A]"}`}>
                  {plan.name}
                </h3>
                <p className={`text-sm ${plan.popular ? "text-white/70" : "text-gray-500"}`}>
                  {plan.description}
                </p>
              </div>

              <div className="mb-6">
                <div className="flex items-baseline gap-1">
                  {typeof getPrice(plan) === "string" ? (
                    <span className={`text-4xl font-bold ${plan.popular ? "text-white" : "text-[#1A1A1A]"}`}>
                      {getPrice(plan)}
                    </span>
                  ) : (
                    <>
                      <span className={`text-4xl font-bold ${plan.popular ? "text-white" : "text-[#1A1A1A]"}`}>
                        ${getPrice(plan)}
                      </span>
                      <span className={`text-sm ${plan.popular ? "text-white/70" : "text-gray-500"}`}>
                        /month
                      </span>
                    </>
                  )}
                </div>
                {getSavings(plan) && billing === "annual" && (
                  <div className={`text-sm mt-1 ${plan.popular ? "text-emerald-400" : "text-emerald-600"}`}>
                    Save ${getSavings(plan)}/year
                  </div>
                )}
              </div>

              <button
                className={`w-full py-3 rounded-xl font-semibold text-sm mb-6 transition-all ${
                  plan.popular
                    ? "bg-white text-[#1A1A1A] hover:bg-gray-100"
                    : plan.enterprise
                    ? "bg-purple-600 text-white hover:bg-purple-700"
                    : "bg-[#1A1A1A] text-white hover:bg-black"
                }`}
              >
                {plan.cta}
              </button>

              <ul className="space-y-3">
                {plan.features.map((feature, fidx) => (
                  <li key={fidx} className="flex items-start gap-3">
                    <div className={`w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 ${
                      feature.included
                        ? plan.popular
                          ? "bg-emerald-500/20 text-emerald-400"
                          : "bg-emerald-100 text-emerald-600"
                        : plan.popular
                        ? "bg-white/10 text-white/30"
                        : "bg-gray-100 text-gray-400"
                    }`}>
                      <Check size={12} strokeWidth={3} />
                    </div>
                    <span className={`text-sm ${
                      feature.included
                        ? feature.highlight
                          ? plan.popular
                            ? "text-white font-semibold"
                            : "text-[#1A1A1A] font-semibold"
                          : plan.popular
                          ? "text-white/80"
                          : "text-gray-700"
                        : plan.popular
                        ? "text-white/40 line-through"
                        : "text-gray-400 line-through"
                    }`}>
                      {feature.text}
                    </span>
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>

        {/* Pro Features Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-3xl p-8 md:p-12 mb-20"
        >
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-100 text-blue-700 rounded-full text-sm font-semibold mb-4">
              <Zap size={16} />
              Pro Features
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-[#1A1A1A] mb-4">
              Why upgrade to Pro?
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Pro members save an average of 18% on shipping costs and book 3x faster with priority access.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {proFeatures.map((feature, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 + idx * 0.05 }}
                className="bg-white rounded-2xl p-6 shadow-sm"
              >
                <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center mb-4">
                  {feature.icon}
                </div>
                <h3 className="text-lg font-bold text-[#1A1A1A] mb-2">{feature.title}</h3>
                <p className="text-sm text-gray-600">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Testimonials */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="mb-20"
        >
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-[#1A1A1A] mb-4">
              Trusted by logistics leaders
            </h2>
            <p className="text-gray-600">See what our customers have to say</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((testimonial, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 + idx * 0.1 }}
                className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm"
              >
                <div className="flex gap-1 mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} size={16} className="text-amber-400" fill="#fbbf24" />
                  ))}
                </div>
                <p className="text-gray-700 mb-6">"{testimonial.quote}"</p>
                <div>
                  <div className="font-semibold text-[#1A1A1A]">{testimonial.author}</div>
                  <div className="text-sm text-gray-500">
                    {testimonial.role}, {testimonial.company}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* FAQ Teaser / CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="bg-[#1A1A1A] rounded-3xl p-8 md:p-12 text-center"
        >
          <Globe size={48} className="text-white/20 mx-auto mb-6" />
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Ready to optimize your cargo operations?
          </h2>
          <p className="text-white/70 max-w-2xl mx-auto mb-8">
            Join 2,000+ forwarders who trust SkySync for their air cargo bookings.
            Start your 14-day free trial today — no credit card required.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button className="px-8 py-4 bg-white text-[#1A1A1A] rounded-xl font-semibold hover:bg-gray-100 transition-colors flex items-center justify-center gap-2">
              Start Free Trial
              <ArrowRight size={18} />
            </button>
            <button className="px-8 py-4 bg-white/10 text-white rounded-xl font-semibold hover:bg-white/20 transition-colors">
              Talk to Sales
            </button>
          </div>
        </motion.div>

        {/* Enterprise Contact */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9 }}
          className="mt-12 text-center"
        >
          <p className="text-gray-500 mb-2">
            Need a custom solution for your enterprise?
          </p>
          <a
            href="mailto:enterprise@skysync.ai"
            className="text-blue-600 font-semibold hover:text-blue-700 flex items-center justify-center gap-2"
          >
            <Users size={18} />
            Contact our enterprise team
          </a>
        </motion.div>
      </div>
    </div>
  );
};

export default PricingPage;

