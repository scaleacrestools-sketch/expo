import Link from 'next/link';
import { FunnelFrame } from './funnel-frame';

export function LegalPage({ title, updated, sections }: { title: string; updated: string; sections: { h: string; p: (string | string[])[] }[] }) {
  return (
    <FunnelFrame width="max-w-[760px]">
      <article className="rounded-lg border border-line bg-white px-5 py-6 sm:px-8 sm:py-8">
        <h1 className="text-[24px] font-semibold text-ink-900">{title}</h1>
        <p className="mt-1 text-[13px] text-ink-500">Last updated {updated}</p>
        <p className="mt-4 rounded-md border border-amber-300 bg-warning-soft px-3 py-2.5 text-[13px] leading-relaxed text-ink-700">Draft for review. This text describes how the platform is designed to operate and must be reviewed by Finsckool’s legal adviser before launch.</p>
        {sections.map((s) => (
          <section key={s.h} className="mt-7">
            <h2 className="text-[16px] font-semibold text-ink-900">{s.h}</h2>
            {s.p.map((x, i) => Array.isArray(x)
              ? <ul key={i} className="mt-2.5 list-disc space-y-1.5 pl-5 text-[14px] leading-relaxed text-ink-700">{x.map((li) => <li key={li}>{li}</li>)}</ul>
              : <p key={i} className="mt-2.5 text-[14px] leading-relaxed text-ink-700">{x}</p>)}
          </section>
        ))}
        <p className="mt-8 flex flex-wrap gap-x-5 gap-y-1 border-t border-line pt-4 text-[13px] text-ink-500">
          <Link href="/terms" className="link">Terms of Use</Link><Link href="/privacy" className="link">Privacy Policy</Link><Link href="/refund-policy" className="link">Refund Policy</Link><Link href="/register" className="link">Back to registration</Link>
        </p>
      </article>
    </FunnelFrame>
  );
}
