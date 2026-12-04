"use client";

import { ROOM_INDEX, ROOMS } from "@/scene/content";

/**
 * Conceptual navigation diagram of the representative residence. It shows how the tour's
 * rooms connect; it is not a floor plan, is not to scale and carries no dimensions.
 */
export function NavigationDiagram({ current, onSelect, compact }: { current: number | null; onSelect: (i: number) => void; compact?: boolean }) {
  const doors: { x: number; y: number }[] = [];
  ROOMS.forEach((a) =>
    a.hotspots.forEach((h) => {
      const b = ROOMS[ROOM_INDEX[h.to]];
      if (a.id > b.id) return;
      const p = a.plan, q = b.plan;
      const x0 = Math.max(p.x, q.x), x1 = Math.min(p.x + p.w, q.x + q.w), y0 = Math.max(p.y, q.y), y1 = Math.min(p.y + p.h, q.y + q.h);
      doors.push({ x: (x0 + x1) / 2, y: (y0 + y1) / 2 });
    }),
  );
  const cur = current === null ? null : ROOMS[current];
  return (
    <figure className="m-0">
      <svg viewBox="0 0 600 330" role="group" aria-label="Conceptual navigation diagram of the representative residence" className="block h-auto w-full">
        {ROOMS.map((r, i) => {
          const on = i === current;
          const p = r.plan;
          return (
            <g
              key={r.id}
              role="button"
              tabIndex={0}
              aria-label={`${r.name}: open 360° view`}
              aria-current={on ? "true" : undefined}
              data-plan-room={r.id}
              onClick={() => onSelect(i)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onSelect(i);
                }
              }}
              className="plan-room cursor-pointer outline-none"
            >
              <rect x={p.x + 2} y={p.y + 2} width={p.w - 4} height={p.h - 4} rx={5} className={on ? "plan-on" : r.kind === "official" ? "plan-official" : "plan-concept"} />
              {(!compact || on) && (
                <text x={p.x + p.w / 2} y={p.y + p.h / 2 + (compact ? -16 : 5)} textAnchor="middle" className={compact ? "plan-label-lg" : "plan-label"} fill={on ? "#17120c" : "#f3ece2"}>
                  {r.name.split(" ").length > 1 && p.w < 100 ? r.name.split(" ").map((w, k) => <tspan key={k} x={p.x + p.w / 2} dy={k ? 17 : -8}>{w}</tspan>) : r.name}
                </text>
              )}
            </g>
          );
        })}
        {doors.map((d, i) => (
          <circle key={i} cx={d.x} cy={d.y} r={compact ? 7 : 5} fill="#e6c68c" stroke="#17120c" strokeWidth={1.5} pointerEvents="none" />
        ))}
        {compact && cur && (
          <g transform={`translate(${cur.plan.x + cur.plan.w / 2} ${cur.plan.y + cur.plan.h / 2 + 12})`} pointerEvents="none">
            <g id="pano-cone" data-rot={cur.plan.rot} style={{ transformOrigin: "0 0" }}>
              <path d="M0 0 L-17 -34 A 38 38 0 0 1 17 -34 Z" fill="#17120c" fillOpacity={0.55} />
              <circle r={7} fill="#17120c" />
            </g>
          </g>
        )}
      </svg>
      <figcaption className={compact ? "mt-1 text-[0.6875rem] leading-snug text-cream/85" : "note mt-2"}>
        {compact ? "Conceptual navigation diagram · not a floor plan" : "Conceptual navigation diagram of the tour's rooms. Not a floor plan, not to scale and without dimensions. Gold dots are doorways you can walk through in the 360° tour."}
      </figcaption>
    </figure>
  );
}
