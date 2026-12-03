/**
 * "Ellington 86" set in the official display face, as it appears in SID Realtech's
 * own project film. No standalone Ellington 86 logo file is published.
 */
export function Wordmark({ className = "" }: { className?: string }) {
  return <span className={`font-display uppercase leading-none tracking-[0.14em] ${className}`}>Ellington 86</span>;
}
