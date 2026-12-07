/** Overall score as a thin ring. Charcoal track, yellow progress, figure in the centre. */
export function ScoreRing({ value, size = 112, stroke = 8, label }: { value: number; size?: number; stroke?: number; label?: string }) {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r;
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }} role="img" aria-label={`${label ?? 'Score'}: ${value} percent`}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#E5E7EB" strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#FBBD0D" strokeWidth={stroke} strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - Math.max(0, Math.min(100, value)) / 100)} />
      </svg>
      <div className="absolute text-center">
        <p className="tabular font-semibold leading-none text-ink-900" style={{ fontSize: size * 0.24 }}>{value}%</p>
        {label && <p className="mt-1 text-[11px] text-ink-500">{label}</p>}
      </div>
    </div>
  );
}
