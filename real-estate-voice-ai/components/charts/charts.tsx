"use client";
import * as React from "react";

/** Lightweight SVG charts (no charting library) */
export function CampaignChart({ data, className = "" }: { data: { day: string; calls: number; connected: number }[]; className?: string }) {
  const W = 400, H = 150, pad = 24;
  const max = Math.max(...data.map((d) => d.calls)) * 1.1;
  const x = (i: number) => pad + (i / (data.length - 1)) * (W - pad * 2);
  const y = (v: number) => H - 20 - (v / max) * (H - 36);
  const path = (k: "calls" | "connected") => data.map((d, i) => `${i ? "L" : "M"}${x(i)},${y(d[k])}`).join(" ");
  const area = `${path("calls")} L${x(data.length - 1)},${H - 20} L${x(0)},${H - 20} Z`;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={className} preserveAspectRatio="none" role="img" aria-label="Calls and connected calls per day">
      <defs><linearGradient id="ca" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6542f5" stopOpacity="0.16" /><stop offset="1" stopColor="#6542f5" stopOpacity="0" /></linearGradient></defs>
      {[0.25, 0.5, 0.75, 1].map((g) => <line key={g} x1={pad} x2={W - pad} y1={y(max * g)} y2={y(max * g)} stroke="#efeff2" />)}
      <path d={area} fill="url(#ca)" />
      <path d={path("calls")} fill="none" stroke="#6542f5" strokeWidth="2" pathLength={1} style={{ strokeDasharray: 1, strokeDashoffset: 0, animation: "drawLine 1.4s ease-out both" }} />
      <path d={path("connected")} fill="none" stroke="#a78bfa" strokeWidth="2" strokeDasharray="4 3" />
      {data.map((d, i) => <text key={d.day} x={x(i)} y={H - 6} fontSize="10" fill="#8f8f98" textAnchor="middle">{d.day}</text>)}
      {data.map((d, i) => <circle key={d.day} cx={x(i)} cy={y(d.calls)} r="3" fill="#fff" stroke="#6542f5" strokeWidth="2" />)}
      <style>{`@keyframes drawLine{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}`}</style>
    </svg>
  );
}

export function CallBars({ values, className = "" }: { values: number[]; className?: string }) {
  const max = Math.max(...values);
  return (
    <svg viewBox="0 0 200 70" className={className} preserveAspectRatio="none" aria-hidden>
      {values.map((v, i) => {
        const h = (v / max) * 56;
        return <rect key={i} x={10 + i * 48} y={64 - h} width="30" height={h} rx="3" fill={i === 0 ? "#ddd4ff" : i === 1 ? "#c3b3ff" : i === 2 ? "#9d84ff" : "#6542f5"} style={{ transformOrigin: "bottom", animation: `growBar 700ms ${i * 90}ms both` }} />;
      })}
      <style>{`@keyframes growBar{from{transform:scaleY(0)}to{transform:scaleY(1)}}`}</style>
    </svg>
  );
}

export function Donut({ value, label }: { value: number; label: string }) {
  const r = 26, c = 2 * Math.PI * r;
  return (
    <div className="flex items-center gap-3">
      <svg width="68" height="68" viewBox="0 0 68 68" aria-hidden>
        <circle cx="34" cy="34" r={r} fill="none" stroke="#efeff2" strokeWidth="8" />
        <circle cx="34" cy="34" r={r} fill="none" stroke="#6542f5" strokeWidth="8" strokeDasharray={`${c * value} ${c}`} strokeLinecap="round" transform="rotate(-90 34 34)" style={{ transition: "stroke-dasharray 900ms ease-out" }} />
      </svg>
      <div className="text-[12px]"><p className="font-medium text-ink">{label}</p><p className="text-ink-3">of contacted leads</p></div>
    </div>
  );
}
