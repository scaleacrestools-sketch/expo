import Link from 'next/link';
import { Logo } from './logo';
import { BRAND, DEMO_MODE, SUPPORT_EMAIL } from '@/config/app';

export function SiteFooter() {
  return (
    <footer className="border-t border-line bg-ink-900 text-white">
      <div className="container-page grid gap-10 py-12 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Logo invert />
          <p className="mt-4 max-w-xs text-[13px] leading-relaxed text-white/60">An assessment-first finance career platform: measure your technical readiness, close genuine skill gaps and prepare for core finance roles.</p>
        </div>
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/40">Assessment</p>
          <ul className="mt-3 space-y-2 text-[13px] text-white/70">
            <li><Link href="/#about" className="hover:text-white">About the assessment</Link></li>
            <li><Link href="/#process" className="hover:text-white">How it works</Link></li>
            <li><Link href="/#pricing" className="hover:text-white">Pricing</Link></li>
            <li><Link href="/#faqs" className="hover:text-white">FAQs</Link></li>
          </ul>
        </div>
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/40">Account</p>
          <ul className="mt-3 space-y-2 text-[13px] text-white/70">
            <li><Link href="/register" className="hover:text-white">Register</Link></li>
            <li><Link href="/login" className="hover:text-white">Student login</Link></li>
            <li><a href={`mailto:${SUPPORT_EMAIL}`} className="hover:text-white">{SUPPORT_EMAIL}</a></li>
            <li><a href={BRAND.site} target="_blank" rel="noopener noreferrer" className="hover:text-white">finsckool.com</a></li>
          </ul>
        </div>
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/40">Legal</p>
          <ul className="mt-3 space-y-2 text-[13px] text-white/70">
            <li><Link href="/privacy" className="hover:text-white">Privacy Policy</Link></li>
            <li><Link href="/terms" className="hover:text-white">Terms of Use</Link></li>
            <li><Link href="/refund-policy" className="hover:text-white">Refund Policy</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-page flex flex-col gap-2 py-5 text-[12px] text-white/45 md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} Finsckool. Placement assistance is not a guarantee of employment or salary.</p>
          {DEMO_MODE && <p>Preview build · the wordmark shown is a placeholder pending the official logo asset.</p>}
        </div>
      </div>
    </footer>
  );
}
