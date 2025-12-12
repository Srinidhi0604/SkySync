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
    <div className="bg-[#0a0a0a]/90 backdrop-blur-sm border border-[#1f1f1f] rounded-2xl p-5 shadow-xl shadow-black/40">
      <div className="flex items-start justify-between mb-3">
        <div>
          <h3 className="text-sm font-semibold text-white">Freight Index</h3>
          <p className="text-[10px] text-[#666]">Last 30 days (mocked if backend lacks pricing history)</p>
        </div>
        <div className={`flex items-center gap-1 text-xs ${up ? "text-emerald-300" : "text-red-300"}`}>
          {up ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
          {up ? "+" : ""}
          {change}%
        </div>
      </div>

      <div className="flex gap-2 mb-3">
        <select
          aria-label="Freight index mode"
          className="bg-[#111] border border-[#222] rounded-lg px-2 py-1 text-xs text-white"
          value={mode}
          onChange={(e) => setMode(e.target.value as any)}
        >
          <option value="Air">Air</option>
          <option value="Ocean">Ocean</option>
          <option value="Express">Express</option>
        </select>
        <select
          aria-label="Freight index region"
          className="bg-[#111] border border-[#222] rounded-lg px-2 py-1 text-xs text-white"
          value={region}
          onChange={(e) => setRegion(e.target.value as any)}
        >
          <option value="APAC">APAC</option>
          <option value="EMEA">EMEA</option>
          <option value="Americas">Americas</option>
        </select>
      </div>

      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="block w-full">
        <path d={path} fill="none" stroke={up ? "#34d399" : "#f87171"} strokeWidth="2" strokeLinejoin="round" />
        <path d={`${path} L ${w - 6} ${h - 6} L 6 ${h - 6} Z`} fill={up ? "rgba(52,211,153,0.08)" : "rgba(248,113,113,0.08)"} />
      </svg>

      <div className="mt-2 flex justify-between text-[10px] text-[#666]">
        <span>{mode}</span>
        <span>{region}</span>
      </div>
    </div>
  );
};


