import { memo, useId } from 'react';

const rnd = (a: number, b: number) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); };

/**
 * Original architectural artwork drawn in SVG (no photograph, no real project): a residential tower at dusk.
 * `lit` (0-1) is the share of windows that are lit; the hero raises it as enquiries are answered.
 * `mark` highlights one home on the facade, the anchor for the product overlays.
 */
export const Skyline = memo(function Skyline({ lit = 0.3, mark = true, className = '' }: { lit?: number; mark?: boolean; className?: string }) {
  const u = useId().replace(/:/g, ''); const W = 900, H = 1000; const FL = 23, BAYS = 7; const x0 = 330, top = 190, fw = 330, fh = 30; const bw = fw / BAYS;
  const floors = Array.from({ length: FL }, (_, f) => f);
  const win = (f: number, b: number, tower: number) => rnd(f + tower * 31, b + tower * 17) < lit;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMax slice" className={className} role="img" aria-label="Illustration of a residential tower at dusk. Illustrative architecture, not an actual project.">
      <defs>
        <linearGradient id={`sk-sky-${u}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1b1640" /><stop offset=".42" stopColor="#4b3f9e" /><stop offset=".7" stopColor="#a58fd6" /><stop offset=".88" stopColor="#ecc9c4" /><stop offset="1" stopColor="#f6e3cf" /></linearGradient>
        <radialGradient id={`sk-sun-${u}`} cx=".22" cy=".86" r=".5"><stop offset="0" stopColor="#ffe2b8" stopOpacity=".85" /><stop offset="1" stopColor="#ffe2b8" stopOpacity="0" /></radialGradient>
        <linearGradient id={`sk-front-${u}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2b2459" /><stop offset="1" stopColor="#3b3270" /></linearGradient>
        <linearGradient id={`sk-side-${u}`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#1a1540" /><stop offset="1" stopColor="#120f2e" /></linearGradient>
        <linearGradient id={`sk-haze-${u}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#efd3c8" stopOpacity="0" /><stop offset="1" stopColor="#f3e2d3" stopOpacity=".95" /></linearGradient>
        <filter id={`sk-glow-${u}`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3" /></filter>
      </defs>
      <rect width={W} height={H} fill={`url(#sk-sky-${u})`} /><rect width={W} height={H} fill={`url(#sk-sun-${u})`} />
      {/* Stars */}
      {Array.from({ length: 34 }, (_, i) => <circle key={i} cx={rnd(i, 1) * W} cy={rnd(i, 2) * 330} r={rnd(i, 3) * 1.1 + 0.3} fill="#fff" opacity={0.25 + rnd(i, 4) * 0.5} />)}
      {/* Distant towers in haze */}
      <g fill="#8d7cc9" opacity=".55"><rect x="40" y="520" width="120" height="480" /><rect x="70" y="470" width="60" height="60" /><rect x="700" y="430" width="150" height="570" /><rect x="735" y="395" width="80" height="40" /></g>
      <g fill="#6c5db3" opacity=".7"><rect x="150" y="610" width="150" height="390" /><rect x="640" y="560" width="90" height="440" /></g>
      {[...Array(11)].map((_, f) => [...Array(5)].map((__, b) => rnd(f + 90, b) < lit * 0.8 ? <rect key={`d${f}-${b}`} x={162 + b * 27} y={628 + f * 30} width="14" height="9" fill="#ffd9a3" opacity=".7" /> : null))}

      {/* Main tower: side face, front face, floor slabs, balconies and glazing */}
      <polygon points={`${x0 + fw},${top} ${x0 + fw + 86},${top + 34} ${x0 + fw + 86},${H} ${x0 + fw},${H}`} fill={`url(#sk-side-${u})`} />
      <rect x={x0} y={top} width={fw} height={H - top} fill={`url(#sk-front-${u})`} />
      {/* Crown */}
      <rect x={x0 + 40} y={top - 46} width={fw - 120} height="46" fill="#241e4f" /><rect x={x0 + 40} y={top - 46} width={fw - 120} height="3" fill="#b7a6ee" opacity=".6" />
      <rect x={x0 + 150} y={top - 108} width="3" height="62" fill="#c9bcff" opacity=".8" /><circle cx={x0 + 151.5} cy={top - 110} r="3.5" fill="#ff9d7a" />
      {floors.map((f) => { const y = top + 12 + f * fh; const shift = f % 2 === 0;
        return (
          <g key={f}>
            {Array.from({ length: BAYS }, (_, b) => { const on = win(f, b, 0); const x = x0 + b * bw + 6;
              return <g key={b}>{on && <rect x={x - 2} y={y - 2} width={bw - 8} height={fh - 9} fill="#ffcf8f" opacity=".5" filter={`url(#sk-glow-${u})`} />}<rect x={x} y={y} width={bw - 12} height={fh - 13} fill={on ? '#ffdcaa' : '#191437'} style={{ transition: 'fill 1.2s ease' }} />{on && <rect x={x + (bw - 12) * 0.55} y={y} width="1.5" height={fh - 13} fill="#b98a55" opacity=".5" />}</g>; })}
            {/* Floor slab and a cantilevered balcony that alternates side, floor by floor */}
            <rect x={x0 - 4} y={y + fh - 11} width={fw + 4} height="3" fill="#cfc4f5" opacity=".55" />
            <rect x={shift ? x0 - 22 : x0 + fw - bw * 2} y={y + fh - 11} width={shift ? bw * 2 + 22 : bw * 2} height="3" fill="#efe9ff" opacity=".9" />
            <rect x={shift ? x0 - 22 : x0 + fw - bw * 2} y={y + fh - 21} width={shift ? bw * 2 + 22 : bw * 2} height="10" fill="#d9ceff" opacity=".13" />
            {/* Side face windows */}
            {[0, 1].map((b) => { const on = win(f, b, 1) && lit > 0.15; return <polygon key={b} points={`${x0 + fw + 10 + b * 38},${y + 6 + b * 14} ${x0 + fw + 36 + b * 38},${y + 16 + b * 14} ${x0 + fw + 36 + b * 38},${y + 33 + b * 14} ${x0 + fw + 10 + b * 38},${y + 23 + b * 14}`} fill={on ? '#e8b987' : '#0c0a22'} opacity={on ? 0.8 : 1} style={{ transition: 'fill 1.2s ease' }} />; })}
          </g>
        ); })}
      {/* The highlighted home */}
      {mark && <g><rect x={x0 + 2 * bw + 2} y={top + 12 + 9 * fh - 4} width={bw * 2 - 4} height={fh - 5} fill="none" stroke="#fff" strokeWidth="2" rx="2" /><rect x={x0 + 2 * bw + 2} y={top + 12 + 9 * fh - 4} width={bw * 2 - 4} height={fh - 5} fill="none" stroke="#fff" strokeWidth="2" rx="2" style={{ transformBox: 'fill-box', transformOrigin: 'center', animation: 'v6-ring 2.4s ease-out infinite' }} /></g>}
      {/* Lower block and landscape */}
      <rect x="470" y="800" width="330" height="200" fill="#221c4a" />
      {[...Array(5)].map((_, f) => [...Array(9)].map((__, b) => <rect key={`l${f}-${b}`} x={482 + b * 35} y={814 + f * 34} width="22" height="18" fill={rnd(f + 50, b) < lit * 1.1 ? '#ffdcaa' : '#15112f'} style={{ transition: 'fill 1.2s ease' }} />))}
      <rect y="700" width={W} height="300" fill={`url(#sk-haze-${u})`} opacity=".45" />
      {/* Planting: two soft layers of canopy */}
      <g fill="#3a2f72" opacity=".9">{[20, 120, 235, 330, 560, 650, 760, 870].map((x, i) => <ellipse key={x} cx={x} cy={985 - (i % 3) * 10} rx={78 + (i % 2) * 20} ry={46 + (i % 3) * 8} />)}</g>
      <g fill="#1d1745">{[-10, 80, 180, 290, 420, 540, 640, 740, 840, 920].map((x, i) => <ellipse key={x} cx={x} cy={1002 - (i % 2) * 6} rx={70 + (i % 3) * 14} ry={30 + (i % 2) * 8} />)}</g>
    </svg>
  );
});
