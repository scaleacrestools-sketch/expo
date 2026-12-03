"use client";
import * as React from "react";

export type TabItem = { key: string; label: string };

export function TabList({
  tabs,
  value,
  onChange,
  tone = "light",
  className = "",
  ariaLabel,
  size = "md",
}: {
  tabs: TabItem[];
  value: string;
  onChange: (key: string) => void;
  tone?: "light" | "dark";
  className?: string;
  ariaLabel: string;
  size?: "sm" | "md";
}) {
  const refs = React.useRef<(HTMLButtonElement | null)[]>([]);
  const onKey = (e: React.KeyboardEvent, i: number) => {
    const n = tabs.length;
    let next = i;
    if (e.key === "ArrowRight") next = (i + 1) % n;
    else if (e.key === "ArrowLeft") next = (i - 1 + n) % n;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = n - 1;
    else return;
    e.preventDefault();
    onChange(tabs[next].key);
    refs.current[next]?.focus();
  };
  const light = tone === "light";
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={`inline-flex max-w-full gap-1 rounded-[12px] p-1 scroll-x ${light ? "bg-app border border-line" : "bg-white/[0.06] border border-white/10"} ${className}`}
    >
      {tabs.map((t, i) => {
        const active = t.key === value;
        return (
          <button
            key={t.key}
            ref={(el) => {
              refs.current[i] = el;
            }}
            role="tab"
            type="button"
            id={`tab-${ariaLabel.replace(/\s+/g, "-").toLowerCase()}-${t.key}`}
            aria-selected={active}
            aria-controls={`panel-${ariaLabel.replace(/\s+/g, "-").toLowerCase()}-${t.key}`}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(t.key)}
            onKeyDown={(e) => onKey(e, i)}
            className={`whitespace-nowrap rounded-[9px] font-medium transition-colors duration-200 ${size === "sm" ? "px-3 py-1.5 text-[13px]" : "px-3.5 py-2 text-sm"} ${
              active
                ? light
                  ? "bg-white text-ink shadow-[0_1px_2px_rgba(23,23,27,0.08)] border border-line"
                  : "bg-white/[0.12] text-white"
                : light
                  ? "text-ink-2 hover:text-ink border border-transparent"
                  : "text-white/60 hover:text-white"
            }`}
          >
            {t.label}
          </button>
        );
      })}
    </div>
  );
}

export function TabPanel({ id, active, ariaLabel, children, className = "" }: { id: string; active: boolean; ariaLabel: string; children: React.ReactNode; className?: string }) {
  const a = ariaLabel.replace(/\s+/g, "-").toLowerCase();
  return (
    <div role="tabpanel" id={`panel-${a}-${id}`} aria-labelledby={`tab-${a}-${id}`} hidden={!active} className={className}>
      {active && children}
    </div>
  );
}
