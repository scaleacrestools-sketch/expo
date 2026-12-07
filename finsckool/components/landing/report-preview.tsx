// Static illustration of the Career Readiness Report used on the landing page. Values are illustrative.
const BARS = [
  ['Accounting and Finance', 82], ['Financial Modeling', 58], ['Equity Research', 74], ['Investment Banking', 66], ['Valuation', 49],
] as const;

export function ScoreRing({ value, size = 120, stroke = 10, label }: { value: number; size?: number; stroke?: number; label?: string }) {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r;
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }} role="img" aria-label={`${label ?? 'Score'}: ${value} percent`}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#EEF0F3" strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#FBBD0D" strokeWidth={stroke} strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - Math.max(0, Math.min(100, value)) / 100)} />
      </svg>
      <div className="absolute text-center">
        <p className="tabular font-display font-extrabold leading-none text-ink-900" style={{ fontSize: size * 0.26 }}>{value}%</p>
        {label && <p className="mt-1 text-[10px] font-medium uppercase tracking-wider text-ink-400">{label}</p>}
      </div>
    </div>
  );
}

export function ReportPreview() {
  return (
    <div className="relative mx-auto w-full max-w-[480px]">
      <div className="absolute -inset-3 -z-10 rounded-[28px] bg-gradient-to-br from-brand/25 via-transparent to-transparent" aria-hidden />
      <div className="rounded-2xl border border-line bg-white p-5 shadow-pop">
        <div className="flex items-center justify-between border-b border-line pb-4">
          <div>
            <p className="eyebrow">Career Readiness Report</p>
            <p className="mt-1 font-display text-[15px] font-bold text-ink-900">Finance Career Assessment</p>
          </div>
          <span className="rounded-md border border-dashed border-ink-300 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-ink-400">Sample</span>
        </div>
        <div className="flex items-center gap-5 py-5">
          <ScoreRing value={68} label="Overall" />
          <div className="min-w-0 flex-1 space-y-2.5">
            <div className="rounded-lg bg-surface px-3 py-2"><p className="text-[10.5px] uppercase tracking-wider text-ink-400">Readiness level</p><p className="text-[13px] font-semibold text-ink-900">Targeted Upskilling Recommended</p></div>
            <div className="grid grid-cols-3 gap-2 text-center">
              {[['34', 'Correct'], ['13', 'Incorrect'], ['3', 'Skipped']].map(([n, l]) => <div key={l} className="rounded-lg border border-line py-1.5"><p className="tabular text-sm font-bold text-ink-900">{n}</p><p className="text-[10px] text-ink-400">{l}</p></div>)}
            </div>
          </div>
        </div>
        <div className="space-y-2.5">
          {BARS.map(([name, v]) => (
            <div key={name} className="grid grid-cols-[150px_1fr_36px] items-center gap-3">
              <p className="truncate text-[12px] text-ink-700">{name}</p>
              <div className="h-1.5 overflow-hidden rounded-full bg-line"><div className={`h-full rounded-full ${v >= 75 ? 'bg-success' : v >= 60 ? 'bg-brand' : 'bg-danger/80'}`} style={{ width: `${v}%` }} /></div>
              <p className="tabular text-right text-[12px] font-semibold text-ink-900">{v}%</p>
            </div>
          ))}
        </div>
        <div className="mt-4 rounded-lg border border-line bg-surface/70 p-3">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-400">Priority skill gaps</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {['DCF and terminal value', 'Debt schedules', 'Accretion / dilution'].map((t) => <span key={t} className="rounded-md bg-white px-2 py-1 text-[11.5px] font-medium text-ink-700 ring-1 ring-line">{t}</span>)}
          </div>
        </div>
      </div>
    </div>
  );
}
