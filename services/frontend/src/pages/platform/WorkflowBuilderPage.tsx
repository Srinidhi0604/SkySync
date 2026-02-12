import React from "react";
import { GitBranch, CheckCircle2, Timer, Play, Workflow as Flowchart } from "lucide-react";

const workflows = [
  { name: "High-value booking", steps: 4, sla: "30m", approvals: "Finance + Ops" },
  { name: "Standard booking", steps: 3, sla: "15m", approvals: "Ops" },
];

export const WorkflowBuilderPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-white pt-20 pb-12 px-6 text-[#1A1A1A]">
      <div className="max-w-5xl mx-auto space-y-8">
        <div>
          <h1 className="text-4xl font-semibold tracking-tight">Workflow Builder</h1>
          <p className="text-gray-500 mt-2">Model approvals and SLAs (Demo Mode).</p>
        </div>

        <div className="space-y-4">
          {workflows.map((w) => (
            <div key={w.name} className="p-5 rounded-2xl border border-gray-200 bg-white shadow-sm flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Flowchart size={24} className="text-blue-600" />
                <div>
                  <div className="font-semibold text-[#1A1A1A]">{w.name}</div>
                  <div className="text-xs text-gray-500">{w.steps} steps • Approvals: {w.approvals}</div>
                </div>
              </div>
              <div className="flex items-center gap-3 text-xs">
                <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-100 flex items-center gap-1">
                  <Timer size={14} /> SLA {w.sla}
                </span>
                <button className="px-3 py-2 rounded-lg border border-gray-200 bg-gray-50 hover:bg-white text-gray-700 flex items-center gap-1">
                  <Play size={14} /> Simulate
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="p-5 rounded-2xl border border-dashed border-gray-300 bg-gray-50 text-gray-600 text-sm flex items-center gap-2">
          <CheckCircle2 size={16} className="text-emerald-600" />
          Drag-and-drop builder coming soon — this is a demo preview.
        </div>
      </div>
    </div>
  );
};

