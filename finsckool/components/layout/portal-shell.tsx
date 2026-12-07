'use client';
import * as React from 'react';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { LogOut, Menu, RotateCcw, X } from 'lucide-react';
import { Logo } from './logo';
import type { NavSection } from '@/config/nav';
import { canAccess, ROLE_LABEL } from '@/config/permissions';
import { useSession } from '@/hooks/use-session';
import { Button, ConfirmDialog, DemoBadge, useToast } from '@/components/ui';
import { DEMO_MODE } from '@/config/app';
import { cn } from '@/lib/utils';
import { resetDemoData } from '@/services/mock/store';

function NavLinks({ nav, onNavigate }: { nav: NavSection[]; onNavigate?: () => void }) {
  const pathname = usePathname();
  const search = useSearchParams();
  const { session } = useSession();
  const current = pathname + (search.get('tab') ? `?tab=${search.get('tab')}` : '');
  const allHrefs = nav.flatMap((s) => s.items.map((i) => i.href));
  // Active = exact match on path+tab; otherwise the plain path entry (or its sub-routes).
  const isActive = (href: string) => {
    if (href === current) return true;
    if (href.includes('?')) return false;
    if (allHrefs.includes(current)) return false;
    return pathname === href || pathname.startsWith(href + '/');
  };
  return (
    <nav aria-label="Primary" className="scroll-thin flex-1 space-y-5 overflow-y-auto px-3 py-4">
      {nav.map((section) => {
        const items = section.items.filter((i) => canAccess(session?.role, i.href.split('?')[0]));
        if (!items.length) return null;
        return (
          <div key={section.title}>
            <p className="px-2.5 pb-1.5 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-white/40">{section.title}</p>
            <ul className="space-y-0.5">
              {items.map((item) => { const active = isActive(item.href); return (
                <li key={item.href + item.label}>
                  <Link href={item.href} onClick={onNavigate} aria-current={active ? 'page' : undefined}
                    className={cn('group flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium transition-colors', active ? 'bg-white/10 text-white' : 'text-white/65 hover:bg-white/5 hover:text-white')}>
                    <item.icon className={cn('h-4 w-4 shrink-0', active ? 'text-brand' : 'text-white/45 group-hover:text-white/80')} aria-hidden />
                    <span className="truncate">{item.label}</span>
                  </Link>
                </li>
              ); })}
            </ul>
          </div>
        );
      })}
    </nav>
  );
}

export function PortalShell({ nav, children, home, portalLabel }: { nav: NavSection[]; children: React.ReactNode; home: string; portalLabel: string }) {
  const [open, setOpen] = React.useState(false);
  const [confirmReset, setConfirmReset] = React.useState(false);
  const { session, logout, loading } = useSession();
  const toast = useToast();
  const initials = (session?.name ?? '?').split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();

  const sidebar = (onNavigate?: () => void) => (
    <div className="flex h-full flex-col bg-ink-900">
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-white/10 px-4">
        <Logo href={home} invert />
        {onNavigate && <button aria-label="Close menu" onClick={onNavigate} className="rounded-md p-1.5 text-white/60 hover:bg-white/10 hover:text-white"><X className="h-5 w-5" /></button>}
      </div>
      <React.Suspense fallback={<div className="flex-1" />}><NavLinks nav={nav} onNavigate={onNavigate} /></React.Suspense>
      <div className="shrink-0 border-t border-white/10 p-3">
        <div className="flex items-center gap-2.5 rounded-lg px-2 py-1.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand text-[12px] font-bold text-ink-900">{initials}</span>
          <div className="min-w-0 flex-1"><p className="truncate text-[13px] font-medium text-white">{loading ? '…' : session?.name}</p><p className="truncate text-[11px] text-white/50">{session ? ROLE_LABEL[session.role] : ''}</p></div>
          <button onClick={logout} aria-label="Sign out" title="Sign out" className="rounded-md p-1.5 text-white/50 hover:bg-white/10 hover:text-white"><LogOut className="h-4 w-4" /></button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-surface">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 lg:block">{sidebar()}</aside>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation menu">
          <div className="absolute inset-0 bg-ink-900/60" onClick={() => setOpen(false)} aria-hidden />
          <div className="absolute inset-y-0 left-0 w-72 max-w-[85vw] animate-fade-in shadow-pop">{sidebar(() => setOpen(false))}</div>
        </div>
      )}
      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-line bg-white/90 px-4 backdrop-blur sm:px-6">
          <button className="rounded-lg p-2 text-ink-700 hover:bg-surface lg:hidden" aria-label="Open menu" onClick={() => setOpen(true)}><Menu className="h-5 w-5" /></button>
          <p className="hidden text-[13px] font-medium text-ink-500 sm:block">{portalLabel}</p>
          <div className="ml-auto flex items-center gap-2">
            {DEMO_MODE && <DemoBadge label="Demo mode · sample data" className="hidden sm:inline-flex" />}
            {DEMO_MODE && <DemoBadge label="Demo" className="sm:hidden" />}
            {DEMO_MODE && <Button variant="outline" size="sm" onClick={() => setConfirmReset(true)} title="Restore the original sample data"><RotateCcw className="h-3.5 w-3.5" /><span className="hidden md:inline">Reset demo data</span></Button>}
            {DEMO_MODE && <Link href="/login" className="rounded-lg border border-line bg-white px-3 py-1.5 text-[13px] font-medium text-ink shadow-sm hover:bg-surface">Switch role</Link>}
          </div>
        </header>
        <main id="main" className="mx-auto w-full max-w-[1400px] px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>
      <ConfirmDialog open={confirmReset} onClose={() => setConfirmReset(false)} title="Reset demo data?" description="All changes made in this browser (registrations, attempts, CRM moves, questions) will be replaced with the original sample data." confirmLabel="Reset data" tone="danger"
        onConfirm={() => { resetDemoData(); toast({ tone: 'success', title: 'Demo data reset', description: 'The original sample data has been restored.' }); }} />
    </div>
  );
}
