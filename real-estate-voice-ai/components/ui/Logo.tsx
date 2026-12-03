import { brand } from "@/config/brand";

/** Original brand symbol: a voice-wave arc rising out of a building silhouette. */
export function BrandMark({ size = 28, dark = false }: { size?: number; dark?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <rect x="1" y="1" width="30" height="30" rx="8" fill={dark ? "#ffffff" : "#17171b"} />
      <path d="M9 23V13.5a1 1 0 0 1 .55-.9l5-2.5a1 1 0 0 1 .9 0l5 2.5a1 1 0 0 1 .55.9V23" stroke={dark ? "#17171b" : "#ffffff"} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M12.5 23v-5M16 23v-7M19.5 23v-5" stroke="#8e73ff" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M22.5 9.5c1.8 1.8 1.8 4.7 0 6.5" stroke="#8e73ff" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M25 7c3.2 3.2 3.2 8.3 0 11.5" stroke="#8e73ff" strokeWidth="1.6" strokeLinecap="round" opacity="0.6" />
    </svg>
  );
}

export function Logo({ dark = false, className = "" }: { dark?: boolean; className?: string }) {
  return (
    <a href="#top" className={`inline-flex items-center gap-2.5 ${className}`} aria-label={`${brand.name} home`}>
      <BrandMark dark={dark} />
      <span className={`font-display text-[17px] font-medium tracking-[-0.01em] ${dark ? "text-white" : "text-ink"}`}>{brand.name}</span>
    </a>
  );
}
