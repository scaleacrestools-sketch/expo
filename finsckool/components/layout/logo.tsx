import Link from 'next/link';
import { cn } from '@/lib/utils';

/**
 * TEMPORARY WORDMARK. The official Finsckool logo file was not available in the repository or from
 * finsckool.com at build time, so this is a plain typographic stand-in in the brand colours. It is
 * not a new brand identity. To use the official logo, place the file in /public and pass its path
 * as logoUrl (Super Admin, Settings, Branding stores it for the demo).
 */
export function Logo({ href = '/', invert, className, logoUrl, compact, tagline }: { href?: string; invert?: boolean; className?: string; logoUrl?: string; compact?: boolean; tagline?: boolean }) {
  return (
    <Link href={href} aria-label="Finsckool, The School of Finance" className={cn('inline-flex items-center gap-2', className)}>
      {logoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={logoUrl} alt="Finsckool" className="h-7 w-auto" />
      ) : (
        <>
          <span aria-hidden className="flex h-6 w-6 shrink-0 items-center justify-center rounded bg-brand text-[13px] font-bold text-ink-900">F</span>
          {!compact && (
            <span className="leading-none">
              <span className={cn('block text-[14px] font-bold tracking-[0.08em]', invert ? 'text-white' : 'text-ink-900')}>FINSCKOOL</span>
              {tagline && <span className={cn('mt-1 block text-[10.5px] tracking-[0.04em]', invert ? 'text-white/55' : 'text-ink-500')}>The School of Finance</span>}
            </span>
          )}
        </>
      )}
    </Link>
  );
}
