import React from "react";
import { motion } from "framer-motion";

export const CapabilitiesPage: React.FC = () => {
  return (
    <div className="flex-1 overflow-y-auto bg-white text-slate-900 relative z-10">
      <main className="lg:py-28 max-w-7xl mx-auto pt-20 px-6 pb-20">
        {/* Header Section */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-10 mb-20 lg:mb-32">
          <div className="max-w-3xl">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="flex items-center gap-2 mb-6"
            >
              <span className="text-xs font-semibold tracking-widest text-slate-500 uppercase">Capabilities</span>
              <svg
                className="w-4 h-4 text-orange-500"
                fill="currentColor"
                viewBox="0 0 20 20"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  fillRule="evenodd"
                  d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z"
                  clipRule="evenodd"
                />
              </svg>
            </motion.div>
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="text-4xl sm:text-5xl lg:text-6xl font-medium tracking-tight text-slate-900 leading-[1.1]"
            >
              Synchronize your global logistics infrastructure.
            </motion.h1>
          </div>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="max-w-lg text-lg text-slate-500 leading-relaxed font-normal"
          >
            Access the best shipping rates while automating your fulfillment workflows for faster, cheaper, and more
            sustainable deliveries.
          </motion.p>
        </div>

        {/* Main Content Grid */}
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-20">
          {/* Left Column: Feature Image */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="min-h-[400px] lg:h-auto overflow-hidden group bg-slate-100 rounded-3xl relative"
          >
            <img
              src="https://images.unsplash.com/photo-1571086291540-b137111fa1c7?w=2560&q=80"
              alt="Shipping Container Port"
              className="transition duration-1000 ease-in-out group-hover:scale-105 filter contrast-[1.1] brightness-[0.95] bg-center w-full h-full object-cover absolute top-0 right-0 bottom-0 left-0 grayscale"
            />

            {/* Overlay Gradient */}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900/40 to-transparent pointer-events-none"></div>

            {/* Floating Badge */}
            <div className="absolute bottom-8 left-8 bg-white/90 backdrop-blur-md border border-white/20 px-4 py-3 rounded-lg shadow-lg">
              <div className="flex items-center gap-3">
                <div className="flex -space-x-2">
                  <span className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-[10px] font-bold border-2 border-white">
                    DHL
                  </span>
                  <span className="w-8 h-8 rounded-full bg-purple-600 flex items-center justify-center text-white text-[10px] font-bold border-2 border-white">
                    FDX
                  </span>
                  <span className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-white text-[10px] font-bold border-2 border-white">
                    +4
                  </span>
                </div>
                <span className="text-xs font-medium text-slate-700">Active Shipments</span>
              </div>
            </div>
          </motion.div>

          {/* Right Column: Features Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2">
            {/* Item 1: Intelligent Routing */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
              className="flex flex-col items-start p-8 border-b border-slate-200 sm:border-r group hover:bg-slate-50/50 transition duration-300"
            >
              <div className="mb-4 text-slate-400 group-hover:text-blue-600 transition-colors">
                <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7"
                  />
                </svg>
              </div>
              <h3 className="text-2xl font-medium tracking-tight text-slate-900 mb-3">Intelligent Routing</h3>
              <p className="text-base text-slate-500 mb-8 leading-relaxed">
                Automatically select carriers based on real-time cost, speed, and performance metrics.
              </p>
              <div className="mt-auto pt-2 flex gap-4 opacity-50 grayscale group-hover:grayscale-0 group-hover:opacity-100 transition duration-500">
                <span className="text-xs font-semibold text-slate-600">DHL</span>
                <span className="text-xs font-semibold text-slate-600">Maersk</span>
              </div>
            </motion.div>

            {/* Item 2: Inventory Sync */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.5 }}
              className="flex flex-col items-start p-8 border-b border-slate-200 group hover:bg-slate-50/50 transition duration-300"
            >
              <div className="mb-4 text-slate-400 group-hover:text-blue-600 transition-colors">
                <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
                  />
                </svg>
              </div>
              <h3 className="text-2xl font-medium tracking-tight text-slate-900 mb-3">Inventory Sync</h3>
              <p className="text-base text-slate-500 mb-8 leading-relaxed">
                Direct integration with your ERP to keep stock levels accurate across all channels.
              </p>
              <div className="mt-auto pt-2 flex gap-4 opacity-50 grayscale group-hover:grayscale-0 group-hover:opacity-100 transition duration-500">
                <span className="text-xs font-semibold text-slate-600">Shopify</span>
                <span className="text-xs font-semibold text-slate-600">Salesforce</span>
              </div>
            </motion.div>

            {/* Item 3: Freight Forwarding */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.6 }}
              className="flex flex-col items-start p-8 border-b sm:border-b-0 sm:border-r border-slate-200 group hover:bg-slate-50/50 transition duration-300"
            >
              <div className="mb-4 text-slate-400 group-hover:text-blue-600 transition-colors">
                <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
              <h3 className="text-2xl font-medium tracking-tight text-slate-900 mb-3">Freight Forwarding</h3>
              <p className="text-base text-slate-500 mb-8 leading-relaxed">
                Ocean and air freight management made simple for large-scale international moves.
              </p>
              <div className="mt-auto pt-2 flex gap-4 opacity-50 grayscale group-hover:grayscale-0 group-hover:opacity-100 transition duration-500">
                <span className="text-xs font-semibold text-slate-600">FedEx</span>
                <span className="text-xs font-semibold text-slate-600">DPD</span>
              </div>
            </motion.div>

            {/* Item 4: Payments & Tax */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.7 }}
              className="flex flex-col items-start p-8 group hover:bg-slate-50/50 transition duration-300"
            >
              <div className="mb-4 text-slate-400 group-hover:text-blue-600 transition-colors">
                <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
              <h3 className="text-2xl font-medium tracking-tight text-slate-900 mb-3">Payments & Tax</h3>
              <p className="text-base text-slate-500 mb-8 leading-relaxed">
                Automated generation of commercial invoices and duties calculation at checkout.
              </p>
              <div className="mt-auto pt-2 flex gap-4 opacity-50 grayscale group-hover:grayscale-0 group-hover:opacity-100 transition duration-500">
                <span className="text-xs font-semibold text-slate-600">Stripe</span>
                <span className="text-xs font-semibold text-slate-600">Adyen</span>
              </div>
            </motion.div>
          </div>
        </div>
      </main>
    </div>
  );
};

