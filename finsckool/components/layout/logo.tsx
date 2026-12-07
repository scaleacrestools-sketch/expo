import Link from 'next/link';
import { cn } from '@/lib/utils';

/**
 * PLACEHOLDER WORDMARK. The official Finsckool logo could not be retrieved while building this
 * preview, so this is a typographic stand-in using the brand colours. Replace it by setting a
 * logo URL in Admin → Website CMS, or by dropping the official asset into /public and editing this file.
 */
export function Logo({ href = '/', invert, className, logoUrl }: { href?: string; invert?: boolean; className?: string; logoUrl?: string }) {
  return (
    <Link href={href} aria-label="Finsckool – The School of Finance" className={cn('inline-flex items-center gap-2.5', className)}>
      {logoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={logoUrl} alt="Finsckool" className="h-8 w-auto" />
      ) : (
        <>
          <span aria-hidden className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand font-display text-[17px] font-extrabold text-ink-900">F</span>
          <span className="leading-none">
            <span className={cn('block font-display text-[17px] font-extrabold tracking-[0.04em]', invert ? 'text-white' : 'text-ink-900')}>FINSCKOOL</span>
            <span className={cn('mt-0.5 block text-[9.5px] font-medium uppercase tracking-[0.18em]', invert ? 'text-white/60' : 'text-ink-400')}>The School of Finance</span>
          </span>
        </>
      )}
    </Link>
  );
}
