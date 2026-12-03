"use client";
import * as React from "react";

/** Deterministic PRNG so server and client render identical windows. */
function mulberry32(a: number) {
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export type TowerProps = {
  /** index of the highlighted apartment window (floor, col) or null */
  highlight?: { floor: number; col: number } | null;
  /** 0..1 how much the windows are lit (evening) */
  dusk?: number;
  className?: string;
  compact?: boolean;
};

/**
 * Original architectural illustration: a contemporary residential high-rise with a glazed core,
 * cantilevered balcony slabs, a side wing and two hazed background towers. Elevation view with a
 * subtle side face for depth. Windows are individually addressable for highlight animations.
 */
export const Tower = React.memo(function Tower({ highlight = null, dusk = 0.55, className = "", compact = false }: TowerProps) {
  const rnd = React.useMemo(() => mulberry32(20241203), []);
  const floors = 22;
  const cols = 6;
  const W = 640, H = 760;
  // main tower geometry
  const tx = 220, tw = 236, tbottom = 690, floorH = 26.5, ttop = tbottom - floors * floorH;
  const sideW = 42; // side face
  const winW = 28, winH = 15, gap = (tw - 28 - cols * winW) / (cols - 1);

  const windows = React.useMemo(() => {
    const arr: { f: number; c: number; lit: number; warm: boolean }[] = [];
    for (let f = 0; f < floors; f++) for (let c = 0; c < cols; c++) {
      const r = rnd();
      arr.push({ f, c, lit: r, warm: rnd() > 0.35 });
    }
    return arr;
  }, [rnd]);

  const sideWins = React.useMemo(() => {
    const arr: { f: number; lit: number }[] = [];
    for (let f = 0; f < floors; f++) arr.push({ f, lit: rnd() });
    return arr;
  }, [rnd]);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={className} role="img" aria-label="Illustration of a modern residential high-rise building" preserveAspectRatio={compact ? "xMidYMax slice" : "xMidYMax meet"}>
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f3f0fb" />
          <stop offset="0.55" stopColor="#f8f6f3" />
          <stop offset="1" stopColor="#f7f6f3" />
        </linearGradient>
        <linearGradient id="glass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#dcd8e6" />
          <stop offset="0.5" stopColor="#c9c4d8" />
          <stop offset="1" stopColor="#b5afc8" />
        </linearGradient>
        <linearGradient id="glassDark" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8d86a6" />
          <stop offset="1" stopColor="#5e5878" />
        </linearGradient>
        <linearGradient id="slab" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#d9d6e2" />
        </linearGradient>
        <linearGradient id="side" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#6c6686" />
          <stop offset="1" stopColor="#4f4a66" />
        </linearGradient>
        <linearGradient id="bgTower" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e2def0" />
          <stop offset="1" stopColor="#cfcbe0" />
        </linearGradient>
        <linearGradient id="bgTower2" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ebe8f4" />
          <stop offset="1" stopColor="#dbd7e8" />
        </linearGradient>
        <radialGradient id="sun" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#c7b6ff" stopOpacity="0.55" />
          <stop offset="1" stopColor="#c7b6ff" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="hl" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#8e73ff" stopOpacity="0.9" />
          <stop offset="1" stopColor="#8e73ff" stopOpacity="0" />
        </radialGradient>
        <filter id="soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3" /></filter>
        <filter id="shadow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="14" /></filter>
      </defs>

      <rect width={W} height={H} fill="url(#sky)" />
      <circle cx="150" cy="150" r="140" fill="url(#sun)" />

      {/* Background towers (hazed) */}
      <g opacity="0.9">
        <rect x="96" y="300" width="112" height="390" fill="url(#bgTower2)" />
        {Array.from({ length: 14 }).map((_, i) => (
          <rect key={i} x="104" y={312 + i * 27} width="96" height="12" fill="#ffffff" opacity="0.5" />
        ))}
        <rect x="536" y="236" width="104" height="454" fill="url(#bgTower)" />
        {Array.from({ length: 17 }).map((_, i) => (
          <g key={i}>
            <rect x="544" y={248 + i * 26} width="88" height="11" fill="#ffffff" opacity="0.45" />
            {[0, 1, 2, 3].map((c) => (
              <rect key={c} x={548 + c * 23} y={250 + i * 26} width="16" height="7" fill={i % 3 === c % 2 ? "#f0d9a8" : "#f3f1f8"} opacity={i % 3 === c % 2 ? dusk * 0.55 : 0.6} />
            ))}
          </g>
        ))}
        <rect x="536" y="226" width="104" height="10" fill="#d5d1e4" />
      </g>

      {/* Ground shadow */}
      <ellipse cx="340" cy="700" rx="260" ry="22" fill="#5e5878" opacity="0.18" filter="url(#shadow)" />

      {/* Main tower side face */}
      <polygon points={`${tx + tw},${ttop} ${tx + tw + sideW},${ttop + 18} ${tx + tw + sideW},${tbottom + 10} ${tx + tw},${tbottom}`} fill="url(#side)" />
      {sideWins.map(({ f, lit }) => {
        const y = ttop + f * floorH + 8;
        return <polygon key={f} points={`${tx + tw + 8},${y + 1} ${tx + tw + sideW - 8},${y + 7} ${tx + tw + sideW - 8},${y + 7 + 11} ${tx + tw + 8},${y + 11 + 1}`} fill={lit < dusk ? "#f5dfae" : "#3f3a55"} opacity={lit < dusk ? 0.65 : 0.7} />;
      })}

      {/* Main tower body */}
      <rect x={tx} y={ttop} width={tw} height={tbottom - ttop} fill="url(#glass)" />
      {/* glazed core strip */}
      <rect x={tx + tw - 66} y={ttop} width="52" height={tbottom - ttop} fill="url(#glassDark)" />
      {Array.from({ length: floors * 2 }).map((_, i) => (
        <rect key={i} x={tx + tw - 66} y={ttop + i * (floorH / 2)} width="52" height="1" fill="#ffffff" opacity="0.12" />
      ))}
      {/* vertical mullions */}
      {[0, 1, 2].map((i) => <rect key={i} x={tx + tw - 66 + 13 + i * 13} y={ttop} width="1" height={tbottom - ttop} fill="#ffffff" opacity="0.14" />)}

      {/* Floor slabs + balconies */}
      {Array.from({ length: floors + 1 }).map((_, f) => {
        const y = ttop + f * floorH;
        return (
          <g key={f}>
            <rect x={tx - 10} y={y} width={tw - 56} height="5" fill="url(#slab)" />
            <rect x={tx - 10} y={y + 5} width={tw - 56} height="2.5" fill="#9b95b3" opacity="0.5" />
            {/* balcony rail */}
            <rect x={tx - 10} y={y - 9} width={tw - 56} height="9" fill="#ffffff" opacity="0.18" />
            <rect x={tx - 10} y={y - 9} width={tw - 56} height="0.8" fill="#ffffff" opacity="0.6" />
          </g>
        );
      })}

      {/* Windows */}
      {windows.map(({ f, c, lit, warm }) => {
        const x = tx + 6 + c * (winW + gap);
        const y = ttop + (floors - 1 - f) * floorH + 7;
        const isLit = lit < dusk;
        const hot = highlight && highlight.floor === f && highlight.col === c;
        if (c >= cols - 1) return null; // core strip occupies right
        return (
          <g key={`${f}-${c}`}>
            <rect x={x} y={y} width={winW} height={winH} rx="0.5" fill={isLit ? (warm ? "#f7dfae" : "#e8e2ff") : "#6f6890"} opacity={isLit ? 0.55 + lit * 0.5 : 0.55} className="transition-[fill,opacity] duration-700" />
            <rect x={x} y={y} width={winW} height="0.8" fill="#ffffff" opacity="0.35" />
            {hot && (
              <>
                <rect x={x - 14} y={y - 12} width={winW + 28} height={winH + 24} fill="url(#hl)" />
                <rect x={x - 1.5} y={y - 1.5} width={winW + 3} height={winH + 3} rx="1.5" fill="#efe9ff" stroke="#6542f5" strokeWidth="1.5" />
              </>
            )}
          </g>
        );
      })}

      {/* Crown */}
      <rect x={tx - 10} y={ttop - 16} width={tw + sideW + 10} height="16" fill="#efedf5" />
      <rect x={tx - 10} y={ttop - 18} width={tw + sideW + 10} height="2" fill="#b7b1c9" />
      <rect x={tx + 60} y={ttop - 44} width="90" height="28" fill="#dad6e6" />
      <rect x={tx + 150} y={ttop - 60} width="14" height="44" fill="#c2bdd3" />
      <circle cx={tx + 157} cy={ttop - 64} r="2.5" fill="#ff6b6b" opacity="0.9" />

      {/* Left low wing */}
      <rect x={tx - 118} y="470" width="118" height="220" fill="#e4e1ec" />
      {Array.from({ length: 8 }).map((_, i) => (
        <g key={i}>
          <rect x={tx - 118} y={478 + i * 27} width="118" height="4" fill="#ffffff" opacity="0.8" />
          {[0, 1, 2].map((c) => (
            <rect key={c} x={tx - 108 + c * 36} y={486 + i * 27} width="26" height="13" fill={(i + c) % 3 === 0 ? "#f3dcaa" : "#aaa4c0"} opacity={(i + c) % 3 === 0 ? dusk * 0.9 : 0.6} />
          ))}
        </g>
      ))}

      {/* Podium */}
      <rect x={tx - 130} y="650" width="430" height="40" fill="#d8d4e2" />
      <rect x={tx - 130} y="648" width="430" height="3" fill="#ffffff" opacity="0.7" />
      {Array.from({ length: 10 }).map((_, i) => <rect key={i} x={tx - 118 + i * 42} y="662" width="24" height="22" fill="#f2e6c9" opacity={0.6 + (i % 2) * 0.3} />)}

      {/* Ground line and trees */}
      <rect x="0" y="690" width={W} height="70" fill="#ecebe8" />
      <rect x="0" y="690" width={W} height="1" fill="#cfcbd8" />
      {[70, 120, 560, 600].map((x, i) => (
        <g key={i}>
          <circle cx={x} cy="676" r={14 + (i % 2) * 4} fill="#bcc9b1" />
          <circle cx={x - 6} cy="684" r={10} fill="#a9b89f" />
          <rect x={x - 1.5} y="684" width="3" height="10" fill="#8f8c82" />
        </g>
      ))}
    </svg>
  );
});
