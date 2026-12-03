"use client";

import { useCallback, useRef, useState } from "react";
import { Minus, Plus, RotateCcw } from "lucide-react";
import type { floorPlans } from "@/data/project";

type Plan = (typeof floorPlans)[number];

/**
 * Zoom + pan viewer for ORIGINAL client floor plans. Rendered only when
 * flags.floorPlansAvailable is true and real plans exist in data/project.ts.
 */
export function FloorPlanViewer({ plans }: { plans: Plan[] }) {
  const [active, setActive] = useState(0);
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const drag = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);

  const reset = useCallback(() => {
    setScale(1);
    setOffset({ x: 0, y: 0 });
  }, []);
  const zoom = (d: number) => setScale((s) => Math.min(4, Math.max(1, +(s + d).toFixed(2))));
  const plan = plans[active];
  if (!plan) return null;

  return (
    <div className="flex flex-col gap-6">
      <div role="tablist" aria-label="Floor plans" className="flex flex-wrap gap-2">
        {plans.map((p, i) => (
          <button
            key={p.id}
            role="tab"
            aria-selected={i === active}
            className={i === active ? "btn-solid" : "btn-outline"}
            onClick={() => {
              setActive(i);
              reset();
            }}
          >
            {p.title}
          </button>
        ))}
      </div>
      <div
        className="relative aspect-[4/3] w-full touch-none overflow-hidden border border-cream/15 bg-cream"
        onPointerDown={(e) => {
          (e.target as HTMLElement).setPointerCapture(e.pointerId);
          drag.current = { x: e.clientX, y: e.clientY, ox: offset.x, oy: offset.y };
        }}
        onPointerMove={(e) => {
          if (!drag.current || scale === 1) return;
          setOffset({ x: drag.current.ox + e.clientX - drag.current.x, y: drag.current.oy + e.clientY - drag.current.y });
        }}
        onPointerUp={() => (drag.current = null)}
        onWheel={(e) => zoom(e.deltaY < 0 ? 0.2 : -0.2)}
      >
        <img
          src={plan.image}
          alt={`${plan.title} floor plan, carpet area ${plan.carpetArea}`}
          draggable={false}
          className="h-full w-full object-contain transition-transform duration-150"
          style={{ transform: `translate(${offset.x}px, ${offset.y}px) scale(${scale})` }}
        />
        <div className="absolute right-3 bottom-3 flex gap-1 bg-ink/80 p-1">
          <button aria-label="Zoom in" className="icon-btn" onClick={() => zoom(0.5)}><Plus size={18} /></button>
          <button aria-label="Zoom out" className="icon-btn" onClick={() => zoom(-0.5)}><Minus size={18} /></button>
          <button aria-label="Reset view" className="icon-btn" onClick={reset}><RotateCcw size={18} /></button>
        </div>
      </div>
    </div>
  );
}
