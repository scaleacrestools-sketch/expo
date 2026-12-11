/** Original vector illustrations. Text is real SVG/HTML text, never baked into an image. */

/**
 * Isometric stall drawing built from the brochure spec: 2 m × 2 m footprint, 2.5 m high,
 * one table, two chairs. Basic = one open front; corner = two open sides.
 * No fascia or backdrop branding is drawn because those are chargeable extras.
 */
export function StallIllustration({ type }: { type: "basic" | "corner" }) {
  // isometric projection helpers (unit = 1 m)
  const u = 62;
  const p = (x: number, y: number, z: number) => `${200 + (x - y) * u * 0.866},${250 + (x + y) * u * 0.5 - z * u}`;
  const poly = (pts: [number, number, number][]) => pts.map((q) => p(...q)).join(" ");
  const H = 2.5;
  return (
    <svg viewBox="0 0 400 380" role="img" aria-label={type === "basic" ? "Diagram of a basic stall: 2 metres by 2 metres, 2.5 metres high, open at the front, with one table and two chairs" : "Diagram of a corner stall: 2 metres by 2 metres, 2.5 metres high, open on two sides, with one table and two chairs"} className="h-auto w-full">
      {/* floor */}
      <polygon points={poly([[0, 0, 0], [2, 0, 0], [2, 2, 0], [0, 2, 0]])} fill="#dfe5f3" stroke="#36315f" strokeWidth="1.5" />
      {/* back wall (x=0 plane) */}
      <polygon points={poly([[0, 0, 0], [0, 2, 0], [0, 2, H], [0, 0, H]])} fill="#fff" stroke="#36315f" strokeWidth="1.5" />
      {/* side wall (y=0 plane) */}
      <polygon points={poly([[0, 0, 0], [2, 0, 0], [2, 0, H], [0, 0, H]])} fill="#f1f4fc" stroke="#36315f" strokeWidth="1.5" />
      {/* panel seams */}
      <g stroke="#b9c4de" strokeWidth="1">
        <line x1={p(0, 1, 0).split(",")[0]} y1={p(0, 1, 0).split(",")[1]} x2={p(0, 1, H).split(",")[0]} y2={p(0, 1, H).split(",")[1]} />
        <line x1={p(1, 0, 0).split(",")[0]} y1={p(1, 0, 0).split(",")[1]} x2={p(1, 0, H).split(",")[0]} y2={p(1, 0, H).split(",")[1]} />
      </g>
      {/* third wall for a basic stall: closes the y=2 side, leaving only the front (x=2) open */}
      {type === "basic" && <polygon points={poly([[0, 2, 0], [2, 2, 0], [2, 2, H], [0, 2, H]])} fill="#f1f4fc" fillOpacity=".72" stroke="#36315f" strokeWidth="1.5" />}
      {/* plain fascia beam(s) across the open side(s) */}
      <polygon points={poly([[2, 0, H], [2, 2, H], [2, 2, H - 0.28], [2, 0, H - 0.28]])} fill="#36315f" />
      {type === "corner" && <polygon points={poly([[0, 2, H], [2, 2, H], [2, 2, H - 0.28], [0, 2, H - 0.28]])} fill="#8f1d6d" />}
      {/* corner post */}
      <line x1={p(2, 2, 0).split(",")[0]} y1={p(2, 2, 0).split(",")[1]} x2={p(2, 2, H).split(",")[0]} y2={p(2, 2, H).split(",")[1]} stroke="#36315f" strokeWidth="3" />
      {/* table */}
      <polygon points={poly([[0.9, 0.5, 0.75], [1.5, 0.5, 0.75], [1.5, 1.5, 0.75], [0.9, 1.5, 0.75]])} fill="#f07a3f" stroke="#36315f" strokeWidth="1.2" />
      <polygon points={poly([[1.5, 0.5, 0.75], [1.5, 1.5, 0.75], [1.5, 1.5, 0], [1.5, 0.5, 0]])} fill="#f2c100" stroke="#36315f" strokeWidth="1.2" />
      <polygon points={poly([[0.9, 1.5, 0.75], [1.5, 1.5, 0.75], [1.5, 1.5, 0], [0.9, 1.5, 0]])} fill="#e0b300" stroke="#36315f" strokeWidth="1.2" />
      {/* two chairs behind the table */}
      {[0.62, 1.38].map((y) => (
        <g key={y} fill="#8f1d6d" stroke="#4b325f" strokeWidth="1">
          <polygon points={poly([[0.35, y - 0.2, 0.45], [0.7, y - 0.2, 0.45], [0.7, y + 0.2, 0.45], [0.35, y + 0.2, 0.45]])} />
          <polygon points={poly([[0.35, y - 0.2, 0.45], [0.35, y + 0.2, 0.45], [0.35, y + 0.2, 0.95], [0.35, y - 0.2, 0.95]])} />
        </g>
      ))}
      {/* dimension labels */}
      <g fontFamily="var(--font-head)" fontWeight="700" fontSize="15" fill="#36315f" textAnchor="middle">
        <text x="290" y="352">2 m</text><text x="108" y="352">2 m</text><text x="368" y="176">2.5 m</text>
      </g>
      <g stroke="#b13f85" strokeWidth="1.5" fill="none">
        <path d={`M${p(2.15, 0, 0)} L${p(2.15, 2, 0)}`} /><path d={`M${p(0, 2.15, 0)} L${p(2, 2.15, 0)}`} /><path d={`M${p(2.2, -0.1, 0)} L${p(2.2, -0.1, H)}`} />
      </g>
    </svg>
  );
}

/** School Passport: indigo cover with orange crest, plus an open page showing five stamp spaces. */
export function PassportVisual() {
  const stamps = [[250, 92, "#b13f85", -8], [338, 96, "#8f1d6d", 6], [252, 178, "#1a7f4b", 5], [340, 182, "#f2c100", -5]] as const;
  return (
    <svg viewBox="0 0 440 300" role="img" aria-label="Illustration of the School Passport: a indigo booklet with five spaces for school stall stamps, four of them stamped" className="h-auto w-full">
      <defs><filter id="ps" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="10" stdDeviation="10" floodColor="#36315f" floodOpacity=".25" /></filter></defs>
      {/* open page */}
      <g filter="url(#ps)" transform="rotate(3 300 150)">
        <rect x="196" y="30" width="216" height="244" rx="10" fill="#fff" stroke="#dfe5f3" />
        <text x="304" y="58" textAnchor="middle" fontFamily="var(--font-head)" fontWeight="700" fontSize="14" letterSpacing="3" fill="#36315f">COLLECT 5 STAMPS</text>
        {[[250, 92], [338, 96], [252, 178], [340, 182], [296, 240]].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y + 14} r={i === 4 ? 24 : 34} fill="none" stroke="#b9c4de" strokeWidth="1.5" strokeDasharray="4 5" />
        ))}
        {stamps.map(([x, y, c, r], i) => (
          <g key={i} transform={`rotate(${r} ${x} ${y + 14})`} fill="none" stroke={c} strokeWidth="2.5" opacity=".9">
            <circle cx={x} cy={y + 14} r="30" /><circle cx={x} cy={y + 14} r="23" strokeWidth="1" />
            <path d={`M${x - 12} ${y + 15}l8 8 16-17`} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        ))}
        <text x="296" y="259" textAnchor="middle" fontFamily="var(--font-head)" fontWeight="700" fontSize="20" fill="#b9c4de">5</text>
      </g>
      {/* cover */}
      <g filter="url(#ps)" transform="rotate(-6 120 150)">
        <rect x="28" y="26" width="190" height="252" rx="12" fill="#36315f" />
        <rect x="38" y="36" width="170" height="232" rx="8" fill="none" stroke="#f07a3f" strokeWidth="1.5" />
        <circle cx="123" cy="122" r="40" fill="none" stroke="#f07a3f" strokeWidth="2" />
        <path d="M123 98 95 112l28 14 21-10.5V128h5v-17.5L123 98Z" fill="#f07a3f" /><path d="M105 124v9c0 4.500 8 9 18 9s18-4.500 18-9v-9l-18 9-18-9Z" fill="#fff" />
        <text x="123" y="196" textAnchor="middle" fontFamily="var(--font-head)" fontWeight="700" fontSize="24" letterSpacing="3" fill="#f07a3f">SCHOOL</text>
        <text x="123" y="222" textAnchor="middle" fontFamily="var(--font-head)" fontWeight="700" fontSize="24" letterSpacing="3" fill="#fff">PASSPORT</text>
        <text x="123" y="248" textAnchor="middle" fontFamily="var(--font-head)" fontWeight="600" fontSize="10" letterSpacing="2.5" fill="#fff" opacity=".8">SMART MEGA EXPO</text>
      </g>
    </svg>
  );
}
