'use client';
import * as React from 'react';
import Link from 'next/link';
import { Menu, X } from 'lucide-react';
import { Logo } from './logo';
import { buttonClass } from '@/components/ui';
import { useDemo } from '@/services/mock/store';
import { inr } from '@/lib/utils';

const LINKS = [
  { href: '/#about', label: 'About Assessment' }, { href: '/#process', label: 'Assessment Process' },
  { href: '/#careers', label: 'Career Opportunities' }, { href: '/#faqs', label: 'FAQs' },
];

export function SiteHeader() {
  const [open, setOpen] = React.useState(false);
  const db = useDemo();
  const fee = inr(db?.settings.payment.assessmentFeePaise ?? 5900);
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/90 backdrop-blur">
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Logo logoUrl={db?.settings.cms.logoUrl || undefined} />
        <nav aria-label="Main" className="hidden items-center gap-7 lg:flex">
          {LINKS.map((l) => <Link key={l.href} href={l.href} className="text-[13.5px] font-medium text-ink-700 hover:text-ink-900">{l.label}</Link>)}
        </nav>
        <div className="hidden items-center gap-2 lg:flex">
          <Link href="/login" className={buttonClass('ghost', 'md')}>Student Login</Link>
          <Link href="/register" className={buttonClass('primary', 'md')}>Take Assessment @ {fee}</Link>
        </div>
        <button className="rounded-lg p-2 text-ink hover:bg-surface lg:hidden" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}</button>
      </div>
      {open && (
        <div className="border-t border-line bg-white lg:hidden">
          <nav aria-label="Mobile" className="container-page flex flex-col gap-1 py-3">
            {LINKS.map((l) => <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="rounded-lg px-2 py-2.5 text-sm font-medium text-ink-700 hover:bg-surface">{l.label}</Link>)}
            <Link href="/login" onClick={() => setOpen(false)} className="rounded-lg px-2 py-2.5 text-sm font-medium text-ink-700 hover:bg-surface">Student Login</Link>
            <Link href="/register" onClick={() => setOpen(false)} className={buttonClass('primary', 'md', 'mt-2')}>Take Assessment @ {fee}</Link>
          </nav>
        </div>
      )}
    </header>
  );
}
