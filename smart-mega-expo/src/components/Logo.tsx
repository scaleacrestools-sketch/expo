/**
 * Interim typographic wordmark. The official brand logo has not been supplied yet;
 * replace this component's contents with the approved artwork (see docs/image-asset-manifest.md).
 */
export function Logo({ light = false, compact = false }: { light?: boolean; compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5" aria-label="Smart Mega School Admission Expo & Kids Carnival">
      <svg width="42" height="42" viewBox="0 0 42 42" aria-hidden className="shrink-0">
        <rect width="42" height="42" rx="9" fill={light ? "#ffd52a" : "#112b72"} />
        <path d="M21 9 6.5 16.5 21 24l11-5.7V26h2.6v-9.5L21 9Z" fill={light ? "#112b72" : "#ffd52a"} />
        <path d="M11.5 22v5.2c0 2.4 4.3 4.8 9.5 4.8s9.5-2.4 9.5-4.8V22L21 27l-9.5-5Z" fill={light ? "#112b72" : "#fff"} />
        <circle cx="33.3" cy="29" r="1.9" fill="#e71479" />
      </svg>
      <span className="leading-none">
        <span className={`block font-[family-name:var(--font-head)] text-[1.35rem] font-bold tracking-wide ${light ? "text-white" : "text-navy"}`}>
          SMART <span className={light ? "text-yellow" : "text-royal"}>MEGA</span>
        </span>
        {!compact && <span className={`mt-0.5 block text-[0.62rem] font-semibold uppercase tracking-[0.14em] ${light ? "text-white/80" : "text-ink-2"}`}>School Admission Expo</span>}
      </span>
    </span>
  );
}
