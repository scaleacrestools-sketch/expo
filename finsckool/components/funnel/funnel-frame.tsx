import { Logo } from '@/components/layout/logo';
import { DemoBadge } from '@/components/ui';
import { DEMO_MODE, SUPPORT_EMAIL } from '@/config/app';
import { cn } from '@/lib/utils';

/** Plain top bar used by checkout, payment status, sign-in and policy pages. No navigation, no footer links beyond support. */
export function FunnelFrame({ children, width = 'max-w-[1040px]', demoLabel, className }: { children: React.ReactNode; width?: string; demoLabel?: string; className?: string }) {
  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <header className="border-b border-line bg-white">
        <div className={cn('mx-auto flex h-14 items-center justify-between gap-4 px-4 sm:px-6', width)}>
          <Logo href="/register" className="sm:hidden" /><Logo href="/register" tagline className="hidden sm:inline-flex" />
          <div className="flex items-center gap-3">
            {DEMO_MODE && demoLabel && <DemoBadge label={demoLabel} />}
            <a href={`mailto:${SUPPORT_EMAIL}`} className="hidden text-[13px] text-ink-500 hover:text-ink-900 sm:inline">{SUPPORT_EMAIL}</a>
          </div>
        </div>
      </header>
      <main className={cn('mx-auto w-full flex-1 px-4 py-6 sm:px-6 sm:py-8', width, className)}>{children}</main>
    </div>
  );
}
