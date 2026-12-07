'use client';
import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowLeftRight, LogOut, Menu, RotateCcw, X } from 'lucide-react';
import { Logo } from '@/components/layout/logo';
import { STUDENT_NAV } from '@/config/nav';
import { DEMO_MODE } from '@/config/app';
import { ConfirmDialog, DemoBadge, useToast } from '@/components/ui';
import { useSession } from '@/hooks/use-session';
import { resetDemoData } from '@/services/mock/store';
import { cn } from '@/lib/utils';

/**
 * Student Assessment Portal shell. A top navigation bar and a centred reading column: a focused
 * workspace rather than an LMS. The live examination and the device check run without it.
 */
export function StudentShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { session, logout } = useSession();
  const toast = useToast();
  const [open, setOpen] = React.useState(false);
  const [menu, setMenu] = React.useState(false);
  const [confirmReset, setConfirmReset] = React.useState(false);
  const ref = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => { setOpen(false); setMenu(false); }, [pathname]);
  React.useEffect(() => {
    if (!menu) return;
    const off = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setMenu(false); };
    document.addEventListener('mousedown', off);
    return () => document.removeEventListener('mousedown', off);
  }, [menu]);
  if (pathname.startsWith('/student/assessment/exam')) return <>{children}</>;

  const isActive = (href: string) => pathname === href || (href !== '/student/dashboard' && pathname.startsWith(href + '/'));
  const initials = (session?.name ?? '?').split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();
  const item = 'flex w-full items-center gap-2 rounded px-2 py-1.5 text-left text-[13px] text-ink-700 hover:bg-surface-2 hover:text-ink-900';
  return (
    <div className="min-h-screen bg-surface" data-portal="student">
      <header className="sticky top-0 z-30 border-b border-line bg-white">
        <div className="mx-auto flex h-14 max-w-[1180px] items-center gap-5 px-4 sm:px-6">
          <Logo href="/student/dashboard" />
          <nav aria-label="Primary" className="hidden h-full flex-1 items-center xl:flex">
            {STUDENT_NAV.map((n) => (
              <Link key={n.href} href={n.href} aria-current={isActive(n.href) ? 'page' : undefined}
                className={cn('relative flex h-full items-center whitespace-nowrap px-2.5 text-[13.5px] transition-colors', isActive(n.href) ? 'font-medium text-ink-900' : 'text-ink-500 hover:text-ink-900')}>
                {n.label}{isActive(n.href) && <span aria-hidden className="absolute inset-x-2.5 bottom-0 h-0.5 bg-brand" />}
              </Link>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-2">
            {DEMO_MODE && <DemoBadge label="Demo" />}
            <div ref={ref} className="relative">
              <button onClick={() => setMenu((m) => !m)} aria-haspopup="true" aria-expanded={menu} aria-label="Account menu" data-testid="profile-menu" className="flex h-8 items-center gap-2 rounded-md pl-1 pr-2 hover:bg-surface-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-ink-900 text-[10.5px] font-semibold text-white">{initials}</span>
                <span className="hidden max-w-[150px] truncate text-[13px] font-medium sm:block">{session?.name}</span>
              </button>
              {menu && (
                <div className="absolute right-0 top-full z-50 mt-1 w-60 rounded-md border border-line bg-white p-1 shadow-pop">
                  <div className="border-b border-line px-2 pb-2 pt-1.5"><p className="truncate text-[13px] font-medium">{session?.name}</p><p className="truncate font-mono text-[12px] text-ink-500">{session?.userId}</p></div>
                  <div className="py-1">
                    <Link href="/student/profile" className={item}>Profile</Link>
                    {DEMO_MODE && <Link href="/login" className={item} data-testid="switch-role"><ArrowLeftRight className="h-3.5 w-3.5" />Switch demo role</Link>}
                    {DEMO_MODE && <button onClick={() => { setMenu(false); setConfirmReset(true); }} className={item}><RotateCcw className="h-3.5 w-3.5" />Reset demo data</button>}
                  </div>
                  <div className="border-t border-line pt-1"><button onClick={logout} className={item} data-testid="sign-out"><LogOut className="h-3.5 w-3.5" />Sign out</button></div>
                </div>
              )}
            </div>
            <button className="rounded-md p-1.5 text-ink-700 hover:bg-surface-2 xl:hidden" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen((o) => !o)} data-testid="student-menu">{open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}</button>
          </div>
        </div>
        {open && (
          <nav aria-label="Primary" className="border-t border-line bg-white px-3 py-2 xl:hidden">
            <ul className="mx-auto grid max-w-[1180px] gap-0.5 sm:grid-cols-3">
              {STUDENT_NAV.map((n) => (
                <li key={n.href}><Link href={n.href} aria-current={isActive(n.href) ? 'page' : undefined} className={cn('flex h-10 items-center gap-2.5 rounded-md px-2.5 text-[14px]', isActive(n.href) ? 'bg-surface-2 font-medium text-ink-900' : 'text-ink-700 hover:bg-surface')}><n.icon className="h-4 w-4 text-ink-400" aria-hidden />{n.label}</Link></li>
              ))}
            </ul>
          </nav>
        )}
      </header>
      <main id="main" className="mx-auto w-full max-w-[1180px] px-4 py-6 sm:px-6 sm:py-8">{children}</main>
      <ConfirmDialog open={confirmReset} onClose={() => setConfirmReset(false)} title="Reset demo data?" description="Everything changed in this browser is replaced with the original sample data." confirmLabel="Reset data" tone="danger"
        onConfirm={() => { resetDemoData(); toast({ tone: 'success', title: 'Demo data reset' }); }} />
    </div>
  );
}
