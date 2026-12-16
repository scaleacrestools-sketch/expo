"use client";
import { useState } from "react";
import type { ScheduleDay } from "@/lib/types";

export function ScheduleTabs({ days }: { days: ScheduleDay[] }) {
  const [active, setActive] = useState(0);
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") setActive((a) => (a + 1) % days.length);
    if (e.key === "ArrowLeft") setActive((a) => (a - 1 + days.length) % days.length);
  };
  return (
    <div>
      {/* Mobile: tabs. Desktop: both days side by side, as the reference's day cards. */}
      <div role="tablist" aria-label="Event days" className="mb-4 grid grid-cols-2 overflow-hidden rounded-[var(--radius-card)] border border-line md:hidden" onKeyDown={onKey}>
        {days.map((d, i) => (
          <button key={d.id} role="tab" id={`tab-${d.id}`} aria-selected={i === active} aria-controls={`panel-${d.id}`} tabIndex={i === active ? 0 : -1} onClick={() => setActive(i)}
            className={`min-h-[48px] font-[family-name:var(--font-head)] text-lg font-bold uppercase tracking-wide ${i === active ? "bg-indigo text-white" : "bg-tint text-indigo"}`}>{d.label}</button>
        ))}
      </div>
      <div className="grid gap-5 md:grid-cols-2">
        {days.map((d, i) => (
          <article key={d.id} id={`panel-${d.id}`} role="tabpanel" aria-labelledby={`tab-${d.id}`} className={`card overflow-hidden ${i === active ? "" : "hidden md:block"}`}>
            <header className="on-dark flex items-baseline justify-between gap-3 px-5 py-3.5 text-white" style={{ background: i === 0 ? "var(--grad-stats)" : "linear-gradient(100deg,#4b325f,#36315f)" }}>
              <h3 className="text-2xl !text-white">{d.label}</h3>
              <p className="font-[family-name:var(--font-head)] font-semibold">{d.dateLabel}</p>
            </header>
            <div className="p-5">
              <p className="font-[family-name:var(--font-head)] text-xl font-bold text-plum">{d.theme}</p>
              <ul className="mt-3 space-y-2.5">
                {(d.timings ?? d.items.map((x) => [x, ""] as [string, string])).map(([it, when]) => <li key={it} className="flex items-start gap-3"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-magenta" aria-hidden /><span className="flex-1">{it}</span><b className="whitespace-nowrap text-indigo">{when}</b></li>)}
              </ul>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
