import React, { useMemo, useState } from "react";
import { TrendingUp, TrendingDown } from "lucide-react";

export type FreightIndexMode = "Air" | "Ocean" | "Express";
export type FreightIndexRegion = "APAC" | "EMEA" | "Americas";

function genSeries(seed: number) {
  const points: number[] = [];
  let v = 100 + seed * 3;
  for (let i = 0; i < 30; i++) {
    const noise = (Math.sin((i + seed) / 4) + Math.random() * 0.5 - 0.25) * 1.6;
    v = Math.max(70, Math.min(140, v + noise));
    points.push(Number(v.toFixed(1)));
  }
  return points;
}

function toPath(points: number[], w: number, h: number, pad = 6) {
  const min = Math.min(...points);
  const max = Math.max(...points);
  const scaleX = (w - pad * 2) / (points.length - 1);
  const scaleY = (h - pad * 2) / Math.max(1, max - min);
  return points
    .map((p, i) => {
      const x = pad + i * scaleX;
      const y = pad + (max - p) * scaleY;
      return `${i === 0 ? "M" : "L"} ${x.toFixed(2)} ${y.toFixed(2)}`;
    })
    .join(" ");
}

export const FreightIndexWidget: React.FC = () => {
  const [mode, setMode] = useState<FreightIndexMode>("Air");
  const [region, setRegion] = useState<FreightIndexRegion>("APAC");

  const seed = useMemo(() => {
    const m = mode === "Air" ? 1 : mode === "Ocean" ? 2 : 3;
    const r = region === "APAC" ? 10 : region === "EMEA" ? 20 : 30;
    return m + r;
  }, [mode, region]);

  const series = useMemo(() => genSeries(seed), [seed]);
  const change = useMemo(() => {
    const first = series[0];
    const last = series[series.length - 1];
    const pct = ((last - first) / first) * 100;
    return Number(pct.toFixed(1));
  }, [series]);

  const up = change >= 0;
  const w = 260;
  const h = 72;
  const path = useMemo(() => toPath(series, w, h), [series]);

  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm">
      <div className="flex items-start justify-between mb-3">
        <div>
          <h3 className="text-sm font-bold text-[#1A1A1A]">Freight Index</h3>
          <p className="text-xs text-gray-500 mt-0.5">Last 30 days (mocked)</p>
        </div>
        <div className={`flex items-center gap-1 text-xs font-semibold ${up ? "text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full" : "text-red-600 bg-red-50 px-2 py-0.5 rounded-full"}`}>
          {up ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
          {up ? "+" : ""}
          {change}%
        </div>
      </div>

      <div className="flex gap-2 mb-4">
        <select
          aria-label="Freight index mode"
          className="bg-gray-50 border border-gray-200 rounded-lg px-2 py-1 text-xs text-[#1A1A1A] focus:outline-none focus:border-blue-500"
          value={mode}
          onChange={(e) => setMode(e.target.value as any)}
        >
          <option value="Air">Air</option>
          <option value="Ocean">Ocean</option>
          <option value="Express">Express</option>
        </select>
        <select
          aria-label="Freight index region"
          className="bg-gray-50 border border-gray-200 rounded-lg px-2 py-1 text-xs text-[#1A1A1A] focus:outline-none focus:border-blue-500"
          value={region}
          onChange={(e) => setRegion(e.target.value as any)}
        >
          <option value="APAC">APAC</option>
          <option value="EMEA">EMEA</option>
          <option value="Americas">Americas</option>
        </select>
      </div>

      <div className="relative h-[80px] w-full bg-gray-50/50 rounded-lg p-2 border border-gray-100">
        <svg width="100%" height="100%" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" className="block w-full h-full">
          <path d={path} fill="none" stroke={up ? "#10b981" : "#ef4444"} strokeWidth="2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
          <path d={`${path} L ${w} ${h} L 0 ${h} Z`} fill={up ? "rgba(16,185,129,0.1)" : "rgba(239,68,68,0.1)"} stroke="none" />
        </svg>
      </div>

      <div className="mt-3 flex justify-between text-xs text-gray-400 font-medium uppercase tracking-wide">
        <span>{mode}</span>
        <span>{region}</span>
      </div>
    </div>
  );
};
