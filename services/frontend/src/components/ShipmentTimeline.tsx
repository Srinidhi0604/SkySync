import React, { useMemo } from "react";
import { CheckCircle2, Clock, AlertTriangle, Truck, Plane, Anchor, Package } from "lucide-react";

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
    s === "completed" ? "text-emerald-300" : s === "in_progress" ? "text-white" : s === "delayed" ? "text-amber-300" : "text-[#666]";
  const dot = (s: TimelineState) =>
    s === "completed" ? "bg-emerald-400" : s === "in_progress" ? "bg-white" : s === "delayed" ? "bg-amber-400" : "bg-[#333]";

  return (
    <div className="bg-[#0a0a0a]/90 backdrop-blur-sm border border-[#1f1f1f] rounded-2xl p-6 shadow-xl shadow-black/40">
      <h3 className="text-sm font-semibold text-white mb-4">Shipment Lifecycle</h3>
      <div className="space-y-4">
        {rendered.map((s, i) => {
          const Icon = iconFor(s.key, s.state);
          return (
            <div key={s.key} className="flex gap-4">
              <div className="flex flex-col items-center">
                <div className={`w-2.5 h-2.5 rounded-full ${dot(s.state)}`} />
                {i < rendered.length - 1 && <div className="w-[2px] flex-1 bg-[#1f1f1f] mt-2" />}
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <div className={`flex items-center gap-2 text-xs font-semibold ${stateColor(s.state)}`}>
                    <Icon size={14} />
                    {s.title}
                  </div>
                  <div className="text-[10px] text-[#666]">{s.timestamp ? new Date(s.timestamp).toLocaleString() : ""}</div>
                </div>
                {s.note && <div className="text-[10px] text-[#777] mt-1">{s.note}</div>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};


