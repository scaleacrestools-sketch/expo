/**
 * Interim typographic wordmark. The official brand logo has not been supplied yet;
 * replace this component's contents with the approved artwork (see docs/image-asset-manifest.md).
 */
export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <svg width="46" height="46" viewBox="0 0 46 46" aria-hidden className="h-[38px] w-[38px] shrink-0 sm:h-[46px] sm:w-[46px]">
        <defs><linearGradient id="lg-mark" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f07a3f" /><stop offset=".55" stopColor="#d4486a" /><stop offset="1" stopColor="#8f1d6d" /></linearGradient></defs>
        <circle cx="23" cy="23" r="23" fill="url(#lg-mark)" />
        <path d="M23 11 8.5 18.5 23 26l11-5.7V28h2.6v-9.5L23 11Z" fill="#fff" />
        <path d="M13.5 24v5.2c0 2.4 4.3 4.8 9.5 4.8s9.5-2.4 9.5-4.8V24L23 29l-9.5-5Z" fill="#fff" opacity=".88" />
        <circle cx="35.3" cy="31" r="1.9" fill="#ffd9b8" />
      </svg>
      <span className="leading-none">
        <span className="block font-[family-name:var(--font-head)] text-[1.25rem] font-bold tracking-wide text-indigo sm:text-[1.45rem]">
          SMART <span className="text-plum">MEGA</span>{" "}
        </span>
        {!compact && <span className="mt-0.5 block whitespace-nowrap text-[0.56rem] font-bold uppercase tracking-[0.13em] text-orange-text sm:text-[0.62rem]">School Admission Expo</span>}
      </span>
    </span>
  );
}
