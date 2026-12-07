'use client';
import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Check } from 'lucide-react';
import { Logo } from '@/components/layout/logo';
import { DEFAULT_SETTINGS } from '@/config/defaults';
import { useDemo } from '@/services/mock/store';
import { cn, inr } from '@/lib/utils';
import { STEPS } from './draft';

const NOTE = ['Name and contact details', 'Education or work background', 'Target roles and current level', 'Confirm, consent and pay'];

/** Split-screen registration frame: fixed context panel on the left, focused form on the right. */
export function RegisterShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const db = useDemo();
  const settings = db?.settings ?? DEFAULT_SETTINGS;
  const a = settings.assessment;
  const step = Math.max(0, STEPS.findIndex((s) => path?.endsWith(s.slug)));
  const support = settings.privacy.supportEmail;
  const phone = settings.branding?.supportPhone;
  const facts: [string, string][] = [
    ['Fee', inr(settings.payment.assessmentFeePaise)], ['Duration', `${a.durationMinutes} minutes`], ['Questions', String(a.totalQuestions)],
    ['Validity', `${a.accessHours} hours from payment`], ['Attempts', a.maxAttempts === 1 ? 'Single attempt' : String(a.maxAttempts)],
  ];

  return (
    <div className="min-h-screen bg-white lg:grid lg:grid-cols-[minmax(340px,35%)_1fr]">
      {/* Context panel (desktop) */}
      <aside className="hidden bg-ink text-white lg:block">
        <div className="sticky top-0 flex h-screen flex-col px-10 py-9 xl:px-12">
          <Logo href="/register" invert tagline />
          <div className="mt-12">
            <h2 className="text-[20px] font-semibold leading-tight text-white">{a.name}</h2>
            <p className="mt-2 max-w-[340px] text-[13.5px] leading-relaxed text-white/60">Register, pay the assessment fee and take a proctored {a.durationMinutes}-minute test. You receive a career report once your result is released.</p>
          </div>

          <ol className="mt-10" aria-label="Registration progress">
            {STEPS.map((s, i) => {
              const done = i < step, cur = i === step;
              return (
                <li key={s.slug} aria-current={cur ? 'step' : undefined} className="relative flex gap-3.5 pb-6 last:pb-0">
                  {i < STEPS.length - 1 && <span aria-hidden className={cn('absolute left-[10px] top-[22px] h-[calc(100%-22px)] w-px', done ? 'bg-brand' : 'bg-white/15')} />}
                  <span aria-hidden className={cn('relative mt-px flex h-[21px] w-[21px] shrink-0 items-center justify-center rounded-full border text-[11px] font-semibold tabular',
                    done ? 'border-brand bg-brand text-ink-900' : cur ? 'border-brand text-brand' : 'border-white/25 text-white/45')}>
                    {done ? <Check className="h-3 w-3" strokeWidth={3} /> : i + 1}
                  </span>
                  <span className="min-w-0">
                    <span className={cn('block text-[13.5px] font-medium leading-[21px]', cur ? 'text-white' : done ? 'text-white/80' : 'text-white/50')}>{s.label}</span>
                    <span className="block text-[12.5px] text-white/40">{NOTE[i]}</span>
                  </span>
                </li>
              );
            })}
          </ol>

          <dl className="mt-10 border-t border-white/10 pt-5 text-[13px]">
            {facts.map(([k, v]) => <div key={k} className="flex justify-between gap-4 py-[5px]"><dt className="text-white/50">{k}</dt><dd className="tabular text-white/90">{v}</dd></div>)}
          </dl>

          <div className="mt-auto pt-8 text-[12.5px] leading-relaxed text-white/50">
            <p>Support</p>
            <p><a href={`mailto:${support}`} className="text-white/85 hover:text-white">{support}</a>{phone ? <span> · {phone}</span> : null}</p>
          </div>
        </div>
      </aside>

      <div className="flex min-h-screen flex-col">
        {/* Mobile header with progress */}
        <header className="sticky top-0 z-20 border-b border-line bg-white lg:hidden">
          <div className="flex h-13 items-center justify-between px-4 py-3">
            <Logo href="/register" />
            <span className="text-[12.5px] text-ink-500">Step <span className="tabular font-medium text-ink-900">{step + 1}</span> of {STEPS.length}</span>
          </div>
          <div className="flex gap-1 px-4 pb-2.5" role="progressbar" aria-valuemin={1} aria-valuemax={STEPS.length} aria-valuenow={step + 1} aria-label="Registration progress">
            {STEPS.map((s, i) => <span key={s.slug} className={cn('h-1 flex-1 rounded-sm', i <= step ? 'bg-brand' : 'bg-line')} />)}
          </div>
        </header>

        <div className="hidden h-14 items-center justify-end px-10 text-[13px] text-ink-500 lg:flex">
          Already registered?<Link href="/login" className="ml-1.5 font-medium text-ink-900 underline-offset-2 hover:underline">Sign in</Link>
        </div>

        <main className="flex-1 px-4 pb-10 pt-6 sm:px-8 lg:px-10 lg:pt-6 xl:px-16">
          <div className="mx-auto w-full max-w-[640px] lg:mx-0">{children}</div>
        </main>

        <footer className="border-t border-line px-4 py-4 text-[12.5px] text-ink-500 sm:px-8 lg:px-10 xl:px-16">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
            <Link href="/terms" className="hover:text-ink-900">Terms</Link><Link href="/privacy" className="hover:text-ink-900">Privacy</Link><Link href="/refund-policy" className="hover:text-ink-900">Refunds</Link>
            <Link href="/login" className="hover:text-ink-900 lg:hidden">Sign in</Link>
            <a href={`mailto:${support}`} className="hover:text-ink-900 lg:hidden">{support}</a>
          </div>
        </footer>
      </div>
    </div>
  );
}
