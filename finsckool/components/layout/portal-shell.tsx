'use client';
import * as React from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeftRight, Bell, ChevronRight, LogOut, Menu, PanelLeftClose, PanelLeftOpen, RotateCcw, Search, X } from 'lucide-react';
import { Logo } from './logo';
import type { NavItem, NavSection } from '@/config/nav';
import { canAccess, ROLE_LABEL } from '@/config/permissions';
import { useSession } from '@/hooks/use-session';
import { ConfirmDialog, DemoBadge, useToast } from '@/components/ui';
import { DEMO_MODE } from '@/config/app';
import { cn, relTime } from '@/lib/utils';
import { resetDemoData, useDemo } from '@/services/mock/store';

export type Portal = 'admin' | 'super' | 'employer';
const PORTAL_NAME: Record<Portal, string> = { admin: 'Operations', super: 'Business Control', employer: 'Employer' };

function useOutside(ref: React.RefObject<HTMLElement | null>, open: boolean, close: () => void) {
  React.useEffect(() => {
    if (!open) return;
    const off = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) close(); };
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
    document.addEventListener('mousedown', off); document.addEventListener('keydown', key);
    return () => { document.removeEventListener('mousedown', off); document.removeEventListener('keydown', key); };
  }, [open, close, ref]);
}

function useActive(nav: NavSection[]) {
  const pathname = usePathname();
  const search = useSearchParams();
  const q = search.get('tab') ? `?tab=${search.get('tab')}` : search.get('view') ? `?view=${search.get('view')}` : '';
  const current = pathname + q;
  const all = nav.flatMap((s) => s.items.map((i) => i.href));
  // Active = exact match on path and tab/view; otherwise the plain path entry (or its sub-routes).
  const isActive = (href: string) => {
    if (href === current) return true;
    if (href.includes('?')) return false;
    if (all.includes(current)) return false;
    return pathname === href || pathname.startsWith(href + '/');
  };
  let crumb: { section: string; item: NavItem } | null = null;
  for (const s of nav) for (const i of s.items) if (!crumb && isActive(i.href)) crumb = { section: s.title, item: i };
  return { isActive, crumb };
}

function NavLinks({ nav, dark, collapsed, onNavigate }: { nav: NavSection[]; dark: boolean; collapsed: boolean; onNavigate?: () => void }) {
  const { session } = useSession();
  const { isActive } = useActive(nav);
  return (
    <nav aria-label="Primary" className={cn('scroll-thin flex-1 overflow-y-auto pb-3', collapsed ? 'px-2' : 'px-2.5')}>
      {nav.map((section, si) => {
        const items = section.items.filter((i) => canAccess(session?.role, i.href.split('?')[0]));
        if (!items.length) return null;
        return (
          <div key={section.title} className={cn(si > 0 && (collapsed ? cn('mt-2 border-t pt-2', dark ? 'border-white/10' : 'border-line') : 'mt-4'))}>
            {!collapsed && <p className={cn('px-2 pb-1 text-[11px] font-medium', dark ? 'text-white/40' : 'text-ink-400')}>{section.title}</p>}
            <ul>
              {items.map((item) => { const active = isActive(item.href); return (
                <li key={item.href + item.label}>
                  <Link href={item.href} onClick={onNavigate} aria-current={active ? 'page' : undefined} title={collapsed ? item.label : undefined}
                    className={cn('relative flex h-8 items-center gap-2.5 rounded-md text-[13px] transition-colors', collapsed ? 'justify-center px-0' : 'px-2',
                      dark ? (active ? 'bg-white/[0.08] font-medium text-white' : 'text-white/65 hover:bg-white/[0.05] hover:text-white')
                           : (active ? 'bg-surface-2 font-medium text-ink-900' : 'text-ink-700 hover:bg-surface hover:text-ink-900'))}>
                    {active && <span aria-hidden className="absolute -left-2.5 top-1.5 h-5 w-[3px] rounded-r bg-brand" />}
                    <item.icon className={cn('h-4 w-4 shrink-0', dark ? (active ? 'text-white' : 'text-white/45') : (active ? 'text-ink-900' : 'text-ink-400'))} aria-hidden />
                    {!collapsed && <span className="truncate">{item.label}</span>}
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

function Breadcrumbs({ nav, portal }: { nav: NavSection[]; portal: Portal }) {
  const { crumb } = useActive(nav);
  const pathname = usePathname();
  const tail = crumb && pathname !== crumb.item.href.split('?')[0] ? decodeURIComponent(pathname.split('/').pop() ?? '') : '';
  return (
    <ol aria-label="Breadcrumb" className="hidden min-w-0 items-center gap-1.5 text-[13px] md:flex">
      <li className="text-ink-500">{PORTAL_NAME[portal]}</li>
      {crumb && <><ChevronRight className="h-3.5 w-3.5 shrink-0 text-ink-300" aria-hidden /><li className="hidden truncate text-ink-500 lg:block">{crumb.section}</li><ChevronRight className="hidden h-3.5 w-3.5 shrink-0 text-ink-300 lg:block" aria-hidden />
        <li className={cn('truncate', tail ? 'text-ink-500' : 'font-medium text-ink-900')}>{tail ? <Link href={crumb.item.href} className="hover:text-ink-900">{crumb.item.label}</Link> : crumb.item.label}</li></>}
      {tail && <><ChevronRight className="h-3.5 w-3.5 shrink-0 text-ink-300" aria-hidden /><li className="truncate font-medium text-ink-900">{tail}</li></>}
    </ol>
  );
}

/** Global search across candidates and the portal's own screens. Opens with "/" or Ctrl/Cmd K. */
function GlobalSearch({ nav, portal }: { nav: NavSection[]; portal: Portal }) {
  const db = useDemo();
  const { session } = useSession();
  const router = useRouter();
  const [q, setQ] = React.useState('');
  const [open, setOpen] = React.useState(false);
  const [idx, setIdx] = React.useState(0);
  const ref = React.useRef<HTMLDivElement>(null);
  const input = React.useRef<HTMLInputElement>(null);
  useOutside(ref, open, () => setOpen(false));
  React.useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const typing = ['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target as HTMLElement)?.tagName);
      if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing)) { e.preventDefault(); input.current?.focus(); }
    };
    document.addEventListener('keydown', key);
    return () => document.removeEventListener('keydown', key);
  }, []);
  const needle = q.trim().toLowerCase();
  const results = React.useMemo(() => {
    if (!needle) return [];
    const pages = nav.flatMap((s) => s.items.filter((i) => canAccess(session?.role, i.href.split('?')[0]) && i.label.toLowerCase().includes(needle)).map((i) => ({ kind: 'Screen', label: i.label, sub: s.title, href: i.href })));
    const canSeeCandidates = portal !== 'employer' && canAccess(session?.role, '/admin/candidates');
    const people = canSeeCandidates ? (db?.students ?? []).filter((s) => `${s.name} ${s.id} ${s.email} ${s.phone}`.toLowerCase().includes(needle)).slice(0, 6).map((s) => ({ kind: 'Candidate', label: s.name, sub: `${s.id} · ${s.email}`, href: `/admin/candidates/${s.id}` })) : [];
    return [...people, ...pages.slice(0, 5)];
  }, [needle, db, nav, session, portal]);
  React.useEffect(() => setIdx(0), [needle]);
  const go = (href: string) => { setOpen(false); setQ(''); input.current?.blur(); router.push(href); };
  return (
    <div ref={ref} className="relative hidden w-full max-w-[320px] sm:block">
      <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-400" aria-hidden />
      <input ref={input} value={q} onChange={(e) => { setQ(e.target.value); setOpen(true); }} onFocus={() => setOpen(true)} data-testid="global-search"
        onKeyDown={(e) => { if (e.key === 'ArrowDown') { e.preventDefault(); setIdx((i) => Math.min(results.length - 1, i + 1)); } else if (e.key === 'ArrowUp') { e.preventDefault(); setIdx((i) => Math.max(0, i - 1)); } else if (e.key === 'Enter' && results[idx]) go(results[idx].href); }}
        placeholder={portal === 'employer' ? 'Search screens' : 'Search candidates and screens'} aria-label="Global search" role="combobox" aria-expanded={open && !!needle} aria-controls="global-search-results"
        className="h-8 w-full rounded-md border border-line bg-surface pl-8 pr-9 text-[13px] text-ink-900 placeholder:text-ink-400 focus:border-ink-900 focus:bg-white focus:outline-none" />
      <span className="kbd pointer-events-none absolute right-2 top-1/2 -translate-y-1/2">/</span>
      {open && needle && (
        <ul id="global-search-results" role="listbox" className="absolute left-0 right-0 top-full z-50 mt-1 max-h-80 overflow-y-auto rounded-md border border-line bg-white p-1 shadow-pop">
          {results.length === 0 && <li className="px-2.5 py-3 text-[13px] text-ink-500">No candidates or screens match “{q}”.</li>}
          {results.map((r, i) => (
            <li key={r.href + r.label} role="option" aria-selected={i === idx}>
              <button onMouseEnter={() => setIdx(i)} onClick={() => go(r.href)} data-testid="search-result" className={cn('flex w-full items-center justify-between gap-3 rounded px-2.5 py-1.5 text-left', i === idx && 'bg-surface-2')}>
                <span className="min-w-0"><span className="block truncate text-[13px] font-medium text-ink-900">{r.label}</span><span className="block truncate text-[12px] text-ink-500">{r.sub}</span></span>
                <span className="shrink-0 text-[11.5px] text-ink-400">{r.kind}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function NotificationsMenu({ portal }: { portal: Portal }) {
  const db = useDemo();
  const [open, setOpen] = React.useState(false);
  const ref = React.useRef<HTMLDivElement>(null);
  useOutside(ref, open, () => setOpen(false));
  const items = React.useMemo(() => [...(db?.audit ?? [])].sort((a, b) => Date.parse(b.at) - Date.parse(a.at)).slice(0, 7), [db]);
  const pendingReviews = (db?.reviews ?? []).filter((r) => r.status === 'PENDING').length;
  if (portal === 'employer') return null;
  return (
    <div ref={ref} className="relative">
      <button onClick={() => setOpen((o) => !o)} aria-label="Notifications" aria-haspopup="true" aria-expanded={open} className="relative flex h-8 w-8 items-center justify-center rounded-md text-ink-500 hover:bg-surface-2 hover:text-ink-900" data-testid="notifications-button">
        <Bell className="h-4 w-4" />{pendingReviews > 0 && <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-brand ring-2 ring-white" aria-hidden />}
      </button>
      {open && (
        <div className="absolute right-0 top-full z-50 mt-1 w-[340px] max-w-[92vw] rounded-md border border-line bg-white shadow-pop">
          <div className="flex items-center justify-between border-b border-line px-3 py-2"><p className="text-[13px] font-semibold">Activity</p>{pendingReviews > 0 && <Link href="/admin/security-reviews" onClick={() => setOpen(false)} className="text-[12.5px] text-ink-500 hover:text-ink-900">{pendingReviews} review{pendingReviews === 1 ? '' : 's'} waiting</Link>}</div>
          <ul className="max-h-80 divide-y divide-line overflow-y-auto">
            {items.length === 0 && <li className="px-3 py-6 text-center text-[13px] text-ink-500">Nothing has happened yet.</li>}
            {items.map((a) => <li key={a.id} className="px-3 py-2"><p className="text-[13px] text-ink-900">{a.detail || a.action.replace(/_/g, ' ').toLowerCase()}</p><p className="mt-0.5 text-[12px] text-ink-500">{a.actor} · {relTime(a.at)}</p></li>)}
          </ul>
          <Link href={portal === 'super' ? '/super-admin/audit-logs' : '/admin/activity'} onClick={() => setOpen(false)} className="block border-t border-line px-3 py-2 text-center text-[13px] font-medium text-ink-900 hover:bg-surface">View all activity</Link>
        </div>
      )}
    </div>
  );
}

function ProfileMenu({ portal, onReset }: { portal: Portal; onReset: () => void }) {
  const { session, logout, loading } = useSession();
  const [open, setOpen] = React.useState(false);
  const ref = React.useRef<HTMLDivElement>(null);
  useOutside(ref, open, () => setOpen(false));
  const initials = (session?.name ?? '?').split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();
  const item = 'flex w-full items-center gap-2 rounded px-2 py-1.5 text-left text-[13px] text-ink-700 hover:bg-surface-2 hover:text-ink-900';
  return (
    <div ref={ref} className="relative">
      <button onClick={() => setOpen((o) => !o)} aria-haspopup="true" aria-expanded={open} aria-label="Account menu" data-testid="profile-menu" className="flex h-8 items-center gap-2 rounded-md pl-1 pr-2 hover:bg-surface-2">
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-ink-900 text-[10.5px] font-semibold text-white">{initials}</span>
        <span className="hidden max-w-[140px] truncate text-[13px] font-medium text-ink-900 lg:block">{loading ? '' : session?.name}</span>
      </button>
      {open && (
        <div className="absolute right-0 top-full z-50 mt-1 w-60 rounded-md border border-line bg-white p-1 shadow-pop">
          <div className="border-b border-line px-2 pb-2 pt-1.5"><p className="truncate text-[13px] font-medium text-ink-900">{session?.name}</p><p className="truncate text-[12px] text-ink-500">{session ? ROLE_LABEL[session.role] : ''} · {session?.email}</p></div>
          <div className="py-1">
            {portal === 'admin' && <Link href="/admin/profile" onClick={() => setOpen(false)} className={item}>My profile and permissions</Link>}
            {session?.role === 'SUPER_ADMIN' && portal === 'super' && <Link href="/admin/dashboard" onClick={() => setOpen(false)} className={item}><ArrowLeftRight className="h-3.5 w-3.5" />Open Operations portal</Link>}
            {session?.role === 'SUPER_ADMIN' && portal === 'admin' && <Link href="/super-admin/dashboard" onClick={() => setOpen(false)} className={item}><ArrowLeftRight className="h-3.5 w-3.5" />Open Business Control</Link>}
            {DEMO_MODE && <Link href="/login" onClick={() => setOpen(false)} className={item} data-testid="switch-role"><ArrowLeftRight className="h-3.5 w-3.5" />Switch demo role</Link>}
            {DEMO_MODE && <button onClick={() => { setOpen(false); onReset(); }} className={item}><RotateCcw className="h-3.5 w-3.5" />Reset demo data</button>}
          </div>
          <div className="border-t border-line pt-1"><button onClick={logout} className={item} data-testid="sign-out"><LogOut className="h-3.5 w-3.5" />Sign out</button></div>
        </div>
      )}
    </div>
  );
}

export function PortalShell({ nav, children, home, portal }: { nav: NavSection[]; children: React.ReactNode; home: string; portal: Portal }) {
  const [open, setOpen] = React.useState(false);
  const [collapsed, setCollapsed] = React.useState(false);
  const [confirmReset, setConfirmReset] = React.useState(false);
  const toast = useToast();
  const dark = portal === 'super';
  React.useEffect(() => { try { setCollapsed(localStorage.getItem('fsk_sidebar') === '1'); } catch { /* ignore */ } }, []);
  const toggle = () => setCollapsed((c) => { try { localStorage.setItem('fsk_sidebar', c ? '0' : '1'); } catch { /* ignore */ } return !c; });

  const sidebar = (isCollapsed: boolean, onNavigate?: () => void) => (
    <div className={cn('flex h-full flex-col border-r', dark ? 'border-ink-800 bg-ink-800' : 'border-line bg-white')}>
      <div className={cn('flex h-14 shrink-0 items-center', isCollapsed ? 'justify-center' : 'justify-between px-4')}>
        <span className="flex items-center gap-2.5"><Logo href={home} invert={dark} compact={isCollapsed} />{!isCollapsed && <span className={cn('whitespace-nowrap rounded border px-1.5 py-px text-[11px] font-medium', dark ? 'border-white/15 text-white/60' : 'border-line text-ink-500')}>{portal === 'super' ? 'Business' : PORTAL_NAME[portal]}</span>}</span>
        {onNavigate && <button aria-label="Close menu" onClick={onNavigate} className={cn('rounded p-1', dark ? 'text-white/60 hover:bg-white/10' : 'text-ink-500 hover:bg-surface-2')}><X className="h-4 w-4" /></button>}
      </div>
      <React.Suspense fallback={<div className="flex-1" />}><NavLinks nav={nav} dark={dark} collapsed={isCollapsed} onNavigate={onNavigate} /></React.Suspense>
      {!onNavigate && (
        <button onClick={toggle} aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'} className={cn('flex h-10 shrink-0 items-center gap-2 border-t text-[12.5px]', isCollapsed ? 'justify-center' : 'px-4', dark ? 'border-white/10 text-white/50 hover:text-white' : 'border-line text-ink-500 hover:text-ink-900')}>
          {isCollapsed ? <PanelLeftOpen className="h-4 w-4" /> : <><PanelLeftClose className="h-4 w-4" />Collapse</>}
        </button>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-surface" data-portal={portal}>
      <aside className={cn('fixed inset-y-0 left-0 z-40 hidden transition-[width] duration-150 lg:block', collapsed ? 'w-16' : 'w-60')}>{sidebar(collapsed)}</aside>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation menu">
          <div className="absolute inset-0 bg-ink-900/40" onClick={() => setOpen(false)} aria-hidden />
          <div className="absolute inset-y-0 left-0 w-64 max-w-[85vw] animate-fade-in shadow-pop">{sidebar(false, () => setOpen(false))}</div>
        </div>
      )}
      <div className={cn('transition-[padding] duration-150', collapsed ? 'lg:pl-16' : 'lg:pl-60')}>
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-line bg-white px-4 lg:px-6">
          <button className="rounded-md p-1.5 text-ink-700 hover:bg-surface-2 lg:hidden" aria-label="Open menu" onClick={() => setOpen(true)}><Menu className="h-5 w-5" /></button>
          <React.Suspense fallback={null}><Breadcrumbs nav={nav} portal={portal} /></React.Suspense>
          <div className="ml-auto flex min-w-0 flex-1 items-center justify-end gap-1.5">
            <GlobalSearch nav={nav} portal={portal} />
            {DEMO_MODE && <DemoBadge label="Demo data" className="mx-1 hidden md:inline-flex" />}
            {DEMO_MODE && <DemoBadge label="Demo" className="mx-1 md:hidden" />}
            <NotificationsMenu portal={portal} />
            <ProfileMenu portal={portal} onReset={() => setConfirmReset(true)} />
          </div>
        </header>
        <main id="main" className="mx-auto w-full max-w-[1520px] px-4 py-5 lg:px-7 lg:py-6">{children}</main>
      </div>
      <ConfirmDialog open={confirmReset} onClose={() => setConfirmReset(false)} title="Reset demo data?" description="Everything changed in this browser (registrations, attempts, CRM moves, questions, users) is replaced with the original sample data." confirmLabel="Reset data" tone="danger"
        onConfirm={() => { resetDemoData(); toast({ tone: 'success', title: 'Demo data reset', description: 'The original sample data has been restored.' }); }} />
    </div>
  );
}
