import React, { useMemo } from "react";
import { CheckCircle2, Clock, AlertTriangle, Truck, Plane, Package } from "lucide-react";

export type TimelineState = "pending" | "in_progress" | "completed" | "delayed";

export type TimelineStep = {
  key: string;
  title: string;
  state: TimelineState;
  timestamp?: string;
  note?: string;
};

const iconFor = (key: string, state: TimelineState) => {
  const base =
    key === "pickup"
      ? Truck
      : key === "main_transit"
      ? Plane
      : key === "delivery"
      ? Package
      : key.includes("customs")
      ? AlertTriangle
      : Clock;
  if (state === "completed") return CheckCircle2;
  if (state === "delayed") return AlertTriangle;
  return base;
};

export function mapBookingToTimeline(input: { status?: string; created_at?: string; mode?: "Air" | "Ocean" | "Express" }): TimelineStep[] {
  const created = input.created_at ? new Date(input.created_at).getTime() : Date.now();
  const stepTime = (hours: number) => new Date(created + hours * 3600 * 1000).toISOString();
  const status = (input.status || "PENDING").toUpperCase();
  const mode = input.mode || "Air";

  // Lightweight adapter: since backend doesn't provide milestones, map generic status to steps.
  const idx =
    status === "DELIVERED"
      ? 6
      : status === "IN_TRANSIT"
      ? 4
      : status === "CONFIRMED"
      ? 2
      : status === "CANCELLED"
      ? 1
      : 1;

  const steps: Array<{ key: string; title: string }> = [
    { key: "pickup", title: "Pickup" },
    { key: "export_customs", title: "Export Customs" },
    { key: "origin_terminal", title: "Origin Terminal Handling" },
    { key: "main_transit", title: `Main Transit (${mode === "Ocean" ? "Vessel" : mode === "Express" ? "Express" : "Flight"})` },
    { key: "import_customs", title: "Import Customs" },
    { key: "destination_terminal", title: "Destination Terminal Handling" },
    { key: "delivery", title: "Delivery Completed" },
  ];

  return steps.map((s, i) => {
    let state: TimelineState = "pending";
    if (i < idx) state = "completed";
    else if (i === idx) state = status === "CANCELLED" ? "delayed" : "in_progress";
    const timestamp = i <= idx ? stepTime(i * (mode === "Ocean" ? 24 : 6)) : undefined;
    return { key: s.key, title: s.title, state, timestamp };
  });
}

export const ShipmentTimeline: React.FC<{ steps: TimelineStep[] }> = ({ steps }) => {
  const rendered = useMemo(() => steps, [steps]);
  const stateColor = (s: TimelineState) =>
    s === "completed" ? "text-emerald-700" : s === "in_progress" ? "text-blue-700" : s === "delayed" ? "text-amber-700" : "text-gray-400";
  const dot = (s: TimelineState) =>
    s === "completed" ? "bg-emerald-500" : s === "in_progress" ? "bg-blue-500" : s === "delayed" ? "bg-amber-500" : "bg-gray-200";

  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-8 shadow-sm">
      <h3 className="text-lg font-bold text-[#1A1A1A] mb-6">Shipment Lifecycle</h3>
      <div className="space-y-0">
        {rendered.map((s, i) => {
          const Icon = iconFor(s.key, s.state);
          return (
            <div key={s.key} className="flex gap-4 group">
              <div className="flex flex-col items-center">
                <div className={`w-3 h-3 rounded-full ${dot(s.state)} z-10 ring-4 ring-white group-hover:scale-110 transition-transform`} />
                {i < rendered.length - 1 && <div className="w-0.5 flex-1 bg-gray-100 -mt-1 -mb-1" />}
              </div>
              <div className="flex-1 pb-8">
                <div className="flex items-center justify-between">
                  <div className={`flex items-center gap-2 text-sm font-semibold ${stateColor(s.state)}`}>
                    <Icon size={16} />
                    {s.title}
                  </div>
                  <div className="text-xs text-gray-500 font-medium">{s.timestamp ? new Date(s.timestamp).toLocaleString() : ""}</div>
                </div>
                {s.note && <div className="text-xs text-gray-500 mt-1">{s.note}</div>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
