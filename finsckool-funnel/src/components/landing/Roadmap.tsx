"use client";

import { ChevronDown, Crosshair, Hammer, TrendingUp } from "lucide-react";
import { useState } from "react";
import { ROADMAP, type Phase } from "@/content/placement-track";

function PhaseDetail({ p }: { p: Phase }) {
  const meta = [
    { icon: Crosshair, label: "Focus area", text: p.focus },
    { icon: Hammer, label: "Hands-on outcome", text: p.outcome },
    { icon: TrendingUp, label: "Career edge", text: p.edge },
  ];
  return (
    <div>
      <dl className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-3">
        {meta.map((m) => (
          <div key={m.label} className="bg-cream-50 p-4">
            <dt className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-gold-700">
              <m.icon className="h-3.5 w-3.5" aria-hidden /> {m.label}
            </dt>
            <dd className="mt-1.5 text-sm font-medium leading-snug text-ink-900">{m.text}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-6 space-y-6">
        {p.modules.map((m) => (
          <article key={m.title}>
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              {m.week && <span className="rounded-md bg-gold-100 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-gold-800 tabular">{m.week}</span>}
              <h4 className="text-[17px] font-semibold text-ink-900">{m.title}</h4>
            </div>
            <div className={`mt-3 grid gap-4 ${m.groups.length > 1 ? "md:grid-cols-2" : ""}`}>
              {m.groups.map((g, gi) => (
                <div key={gi} className={m.groups.length > 1 ? "rounded-xl border border-line-soft bg-white p-4" : ""}>
                  {(g.heading || g.week) && (
                    <p className="mb-2 flex items-center gap-2 text-[13px] font-semibold text-ink-900">
                      {g.heading}
                      {g.week && <span className="text-xs font-medium text-ink-500 tabular">· {g.week}</span>}
                    </p>
                  )}
                  {g.intro && <p className="mb-2 text-sm text-ink-600">{g.intro}</p>}
                  <ul className={`grid gap-x-6 gap-y-2 ${m.groups.length === 1 && g.items.length > 5 ? "sm:grid-cols-2" : ""}`}>
                    {g.items.map((it) => (
                      <li key={it} className="flex gap-2.5 text-[14.5px] leading-snug text-ink-600">
                        <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-[2px] bg-gold-500" aria-hidden />
                        {it}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

export function Roadmap() {
  const [active, setActive] = useState(0);
  const [openMobile, setOpenMobile] = useState<number | null>(0);
  const p = ROADMAP[active];

  return (
    <>
      {/* Desktop: index + panel */}
      <div className="hidden gap-8 lg:grid lg:grid-cols-[320px_1fr]">
        <div role="tablist" aria-label="Curriculum phases" aria-orientation="vertical" className="relative self-start lg:sticky lg:top-28">
          <span className="absolute bottom-6 left-[19px] top-6 w-px bg-line" aria-hidden />
          {ROADMAP.map((ph, i) => {
            const on = i === active;
            return (
              <button
                key={ph.n}
                type="button"
                role="tab"
                id={`phase-tab-${i}`}
                aria-selected={on}
                aria-controls="phase-panel"
                tabIndex={on ? 0 : -1}
                onClick={() => setActive(i)}
                onKeyDown={(e) => {
                  if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                    e.preventDefault();
                    const n = (i + (e.key === "ArrowDown" ? 1 : ROADMAP.length - 1)) % ROADMAP.length;
                    setActive(n);
                    document.getElementById(`phase-tab-${n}`)?.focus();
                  }
                }}
                className={`relative flex w-full items-start gap-4 rounded-2xl p-3 text-left transition ${on ? "bg-white shadow-card" : "hover:bg-white/60"}`}
              >
                <span
                  className={`relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border text-sm font-bold tabular transition ${
                    on ? "border-ink-900 bg-ink-900 text-gold-300" : "border-line bg-cream-100 text-ink-500"
                  }`}
                >
                  {String(ph.n).padStart(2, "0")}
                </span>
                <span className="pt-0.5">
                  <span className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-500 tabular">{ph.weeks}</span>
                  <span className={`mt-0.5 block text-[15px] font-semibold leading-snug ${on ? "text-ink-900" : "text-ink-600"}`}>{ph.title}</span>
                </span>
              </button>
            );
          })}
        </div>
        <div id="phase-panel" role="tabpanel" aria-labelledby={`phase-tab-${active}`} className="rounded-[var(--radius-card)] border border-line bg-cream-50 p-8 shadow-card" key={active}>
          <div className="animate-rise">
            <p className="eyebrow">
              Phase {String(p.n).padStart(2, "0")} · {p.weeks}
            </p>
            <h3 className="mt-2 text-[28px] font-bold tracking-tight text-ink-900">{p.title}</h3>
            <div className="mt-6">
              <PhaseDetail p={p} />
            </div>
          </div>
        </div>
      </div>

      {/* Mobile / tablet: accordion */}
      <div className="space-y-3 lg:hidden">
        {ROADMAP.map((ph, i) => {
          const on = openMobile === i;
          return (
            <div key={ph.n} className={`overflow-hidden rounded-2xl border transition ${on ? "border-ink-900/15 bg-cream-50 shadow-card" : "border-line bg-white"}`}>
              <h3>
                <button
                  type="button"
                  aria-expanded={on}
                  aria-controls={`phase-m-${i}`}
                  onClick={() => setOpenMobile(on ? null : i)}
                  className="flex w-full items-center gap-4 p-4 text-left"
                >
                  <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold tabular ${on ? "bg-ink-900 text-gold-300" : "bg-cream-200 text-ink-600"}`}>
                    {String(ph.n).padStart(2, "0")}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-500 tabular">{ph.weeks}</span>
                    <span className="mt-0.5 block font-semibold leading-snug text-ink-900">{ph.title}</span>
                  </span>
                  <ChevronDown className={`h-5 w-5 shrink-0 text-ink-500 transition ${on ? "rotate-180" : ""}`} aria-hidden />
                </button>
              </h3>
              {on && (
                <div id={`phase-m-${i}`} className="animate-rise px-4 pb-5">
                  <PhaseDetail p={ph} />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </>
  );
}
