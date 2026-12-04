"use client";

import type { ReactNode } from "react";
import { ChevronDown, ChevronUp, PanelBottomOpen, X } from "lucide-react";
import { useScene } from "@/scene/store";

/**
 * The scene information panel. A floating side panel on desktop and landscape screens,
 * a bottom sheet on portrait phones. Users can minimise it to its header and actions,
 * or hide it behind a single button so the building or room is unobstructed.
 */
export function Sheet({
  label,
  eyebrow,
  title,
  actions,
  children,
  wide,
}: {
  label: string;
  eyebrow?: ReactNode;
  title: ReactNode;
  /** Always visible, also when minimised. */
  actions?: ReactNode;
  children?: ReactNode;
  wide?: boolean;
}) {
  const sheet = useScene((s) => s.sheet);
  const setSheet = useScene((s) => s.setSheet);
  if (sheet === "closed") {
    return (
      <button type="button" onClick={() => setSheet("open")} className="glass pointer-events-auto absolute bottom-[max(1rem,env(safe-area-inset-bottom))] left-4 z-20 flex min-h-12 items-center gap-2 rounded-full px-5 text-sm font-medium text-white">
        <PanelBottomOpen size={18} strokeWidth={1.5} /> Show {label.toLowerCase()}
      </button>
    );
  }
  const mini = sheet === "mini";
  return (
    <section aria-label={label} data-scrollable className={`sheet glass panel pointer-events-auto ${wide ? "sheet-wide" : ""}`}>
      <button type="button" aria-hidden tabIndex={-1} onClick={() => setSheet(mini ? "open" : "mini")} className="sheet-handle" />
      <div className="flex items-start gap-2">
        <div className="min-w-0 flex-1">
          {eyebrow && <p className="eyebrow">{eyebrow}</p>}
          <h2 className="scene-title mt-1.5" aria-live="polite">{title}</h2>
        </div>
        <button type="button" onClick={() => setSheet(mini ? "open" : "mini")} aria-label={mini ? "Expand panel" : "Minimise panel"} aria-expanded={!mini} className="round-btn h-11 w-11 border-cream/30">
          {mini ? <ChevronUp size={18} strokeWidth={1.5} /> : <ChevronDown size={18} strokeWidth={1.5} />}
        </button>
        <button type="button" onClick={() => setSheet("closed")} aria-label="Hide panel" className="round-btn h-11 w-11 border-cream/30">
          <X size={18} strokeWidth={1.5} />
        </button>
      </div>
      {!mini && children && <div className="sheet-body mt-3">{children}</div>}
      {actions && <div className="mt-3 shrink-0">{actions}</div>}
    </section>
  );
}
