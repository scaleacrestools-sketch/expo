"use client";
import { countdownState } from "@/lib/countdown";
import { useEffect, useState } from "react";

/** Counts down to the event start, then switches to "happening now", then "concluded". */
export function Countdown({ startsAt, endsAt, light }: { startsAt: string; endsAt: string; light?: boolean }) {
  // Rendered after mount so server and client never disagree about "now".
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => { setNow(Date.now()); const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  const s = now === null ? null : countdownState(now, startsAt, endsAt);
  const text = light ? "text-white" : "text-indigo";
  if (s?.phase === "live") return <p className={`font-[family-name:var(--font-head)] text-2xl font-bold ${light ? "text-orange" : "text-orange-text"}`} role="status">The exhibition is on now. Entry is free.</p>;
  if (s?.phase === "ended") return <p className={`font-[family-name:var(--font-head)] text-xl font-bold ${text}`} role="status">This edition has concluded. Thank you for visiting.</p>;
  const units: [string, number | undefined][] = [["Days", s?.days], ["Hours", s?.hours], ["Minutes", s?.minutes], ["Seconds", s?.seconds]];
  return (
    <div role="timer" aria-label="Time until the exhibition opens" className="grid max-w-md grid-cols-4 gap-2 sm:gap-3">
      {units.map(([label, v]) => (
        <div key={label} className={`rounded-[var(--radius-card)] border px-1 py-3 text-center ${light ? "border-white/25 bg-white/10" : "border-line bg-white"}`}>
          <div className={`font-[family-name:var(--font-head)] text-3xl font-bold tabular-nums sm:text-4xl ${text}`} suppressHydrationWarning>{v === undefined ? "––" : String(v).padStart(2, "0")}</div>
          <div className={`text-[0.68rem] font-semibold uppercase tracking-[0.14em] ${light ? "text-white/75" : "text-ink-2"}`}>{label}</div>
        </div>
      ))}
    </div>
  );
}
