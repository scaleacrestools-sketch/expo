'use client';
import * as React from 'react';
import Link from 'next/link';
import {
  ArrowRight, BadgeCheck, BarChart3, Briefcase, Calculator, CheckCircle2, ChevronDown, ClipboardCheck, Clock, CreditCard, FileSpreadsheet, FileText,
  GraduationCap, Landmark, LineChart, MonitorCheck, PieChart, ShieldCheck, Sparkles, Target, TrendingUp, UserCheck, Users,
} from 'lucide-react';
import { buttonClass } from '@/components/ui';
import { ReportPreview } from './report-preview';
import { DEFAULT_SETTINGS } from '@/config/defaults';
import { DEMO_MODE } from '@/config/app';
import { useDemo } from '@/services/mock/store';
import { cn, inr } from '@/lib/utils';

function Section({ id, eyebrow, title, intro, children, tone = 'white', className }: { id?: string; eyebrow?: string; title: string; intro?: string; children: React.ReactNode; tone?: 'white' | 'surface'; className?: string }) {
  return (
    <section id={id} className={cn('scroll-mt-20 py-16 sm:py-20', tone === 'surface' ? 'bg-surface' : 'bg-white', className)}>
      <div className="container-page">
        <div className="mb-10 max-w-2xl">
          {eyebrow && <p className="eyebrow mb-2 text-brand-700">{eyebrow}</p>}
          <h2 className="text-[26px] font-bold leading-tight sm:text-[32px]">{title}</h2>
          {intro && <p className="mt-3 text-[15px] leading-relaxed text-ink-500">{intro}</p>}
        </div>
        {children}
      </div>
    </section>
  );
}

const HIGHLIGHTS = [
  { icon: Clock, label: '45-Minute Assessment' }, { icon: FileText, label: 'Personalised Skill Report' }, { icon: Landmark, label: 'Industry-Relevant Questions' },
  { icon: Target, label: 'Career Readiness Analysis' }, { icon: MonitorCheck, label: '24-Hour Flexible Test Access' },
];
const AUDIENCE = [
  { icon: GraduationCap, title: 'Students and freshers', points: ['BCom, BBA and MBA Finance students and graduates', 'CA and CFA aspirants', 'Candidates targeting entry-level finance roles'] },
  { icon: Briefcase, title: 'Working professionals', points: ['Investment banking operations, accounting and analyst roles', 'Professionals aiming to move into core finance', 'Anyone benchmarking their skills before a job switch'] },
];
const DOMAINS = [
  { icon: Calculator, title: 'Accounting and Finance Fundamentals', q: 10, d: 'Financial statements, working capital, ratios and three-statement linkages.' },
  { icon: FileSpreadsheet, title: 'Financial Modeling', q: 10, d: 'Forecast drivers, debt schedules, free cash flow, scenarios and Excel practice.' },
  { icon: LineChart, title: 'Equity Research', q: 10, d: 'Multiples, target prices, earnings quality and sector-specific valuation.' },
  { icon: Landmark, title: 'Investment Banking', q: 10, d: 'M&A process, accretion and dilution, IPOs, LBOs and deal documentation.' },
  { icon: PieChart, title: 'Valuation', q: 5, d: 'DCF, WACC, terminal value, trading and transaction comparables.' },
  { icon: Sparkles, title: 'Practical Finance and AI', q: 5, d: 'Short case studies and responsible use of AI tools in analysis.' },
];
const STEPS = [
  { icon: UserCheck, t: 'Register', d: 'Tell us about your education, experience and career interests. It takes about three minutes.' },
  { icon: CreditCard, t: 'Pay the assessment fee', d: 'Your access opens the moment payment is verified. Confirmation arrives on WhatsApp and email.' },
  { icon: MonitorCheck, t: 'Check your device', d: 'A guided check of your browser, connection, webcam and microphone before you begin.' },
  { icon: ClipboardCheck, t: 'Take the assessment', d: '50 questions in 45 minutes, any time within 24 hours. Answers save automatically.' },
  { icon: BarChart3, t: 'Get your report', d: 'Subject-wise scores, skill gaps and a recommended pathway based on your actual results.' },
  { icon: Users, t: 'Plan your next step', d: 'Book a counselling session to discuss placement screening or targeted upskilling.' },
];
const PATHWAYS = [
  { band: '80% and above', title: 'Placement screening', d: 'Practical assignment and technical interview, then introductions to hiring teams as openings arise.', tone: 'border-success/40 bg-success-soft' },
  { band: '60% – 79%', title: 'Targeted upskilling', d: 'Close the specific gaps your report identifies, then re-test your readiness with a practical assignment.', tone: 'border-brand/50 bg-brand-50' },
  { band: 'Below 60%', title: 'Foundation development', d: 'Rebuild core concepts with a structured plan before role-specific preparation.', tone: 'border-line bg-surface' },
];
const ROLES = [
  { title: 'Investment Banking Analyst', d: 'Valuation, deal models and transaction materials for M&A and fundraising.' },
  { title: 'Equity Research Associate', d: 'Company models, earnings analysis and research notes for investors.' },
  { title: 'Financial Modeling / FP&A Analyst', d: 'Forecasts, budgets and decision models for management teams.' },
  { title: 'Valuation and Transaction Advisory', d: 'Business valuations for reporting, deals and fundraising.' },
];

export function Landing() {
  const db = useDemo();
  const cms = db?.settings.cms ?? DEFAULT_SETTINGS.cms;
  const a = db?.settings.assessment ?? DEFAULT_SETTINGS.assessment;
  const fee = inr(db?.settings.payment.assessmentFeePaise ?? DEFAULT_SETTINGS.payment.assessmentFeePaise);
  const cta = cms.ctaPrimary.replace('₹59', fee);
  const [openFaq, setOpenFaq] = React.useState<number | null>(0);
  const mentors = cms.mentors.filter((m) => m.verified), outcomes = cms.outcomes.filter((o) => o.verified);

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-line bg-white">
        <div className="pointer-events-none absolute inset-0 -z-0 bg-[radial-gradient(60%_60%_at_85%_10%,rgba(251,189,13,0.10),transparent_60%)]" aria-hidden />
        <div className="container-page relative grid items-center gap-12 py-14 lg:grid-cols-[1.05fr_0.95fr] lg:py-20">
          <div>
            <p className="eyebrow mb-4 inline-flex items-center gap-2 text-brand-700"><span className="h-px w-6 bg-brand" aria-hidden />{cms.heroEyebrow}</p>
            <h1 className="text-[38px] font-extrabold leading-[1.08] sm:text-[52px]">{cms.heroTitle}</h1>
            <p className="mt-5 max-w-xl text-[16px] leading-relaxed text-ink-500">{cms.heroBody}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/register" className={buttonClass('primary', 'lg')}>{cta}<ArrowRight className="h-4 w-4" /></Link>
              <Link href="#process" className={buttonClass('outline', 'lg')}>{cms.ctaSecondary}</Link>
            </div>
            <ul className="mt-9 grid gap-x-6 gap-y-2.5 sm:grid-cols-2">
              {HIGHLIGHTS.map((h) => <li key={h.label} className="flex items-center gap-2.5 text-[13.5px] font-medium text-ink-700"><h.icon className="h-4 w-4 text-brand-600" aria-hidden />{h.label.replace('45-Minute', `${a.durationMinutes}-Minute`).replace('24-Hour', `${a.accessHours}-Hour`)}</li>)}
            </ul>
          </div>
          <ReportPreview />
        </div>
      </section>

      <Section id="about" eyebrow="Who it is for" title="Who should take this assessment?" intro="The assessment is built for people who already have some exposure to finance and want an honest, structured read on where they stand." tone="surface">
        <div className="grid gap-5 md:grid-cols-2">
          {AUDIENCE.map((x) => (
            <div key={x.title} className="rounded-xl border border-line bg-white p-6 shadow-card">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-ink text-brand"><x.icon className="h-5 w-5" /></span>
              <h3 className="mt-4 text-lg font-bold">{x.title}</h3>
              <ul className="mt-3 space-y-2">{x.points.map((p) => <li key={p} className="flex gap-2.5 text-[14px] text-ink-700"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden />{p}</li>)}</ul>
            </div>
          ))}
        </div>
      </Section>

      <Section id="careers" eyebrow="Career growth" title="Where stronger technical skills can take you" intro="Core finance roles reward demonstrable technical ability. The assessment shows how close you are to the bar these roles typically expect.">
        <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
          <div className="rounded-xl border border-line bg-ink-900 p-7 text-white">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brand">Illustrative example</p>
            <p className="mt-4 text-[15px] leading-relaxed text-white/75">A professional earning <span className="font-semibold text-white">₹8 LPA</span> in an operations role may aspire to a core finance role paying around <span className="font-semibold text-white">₹18 LPA</span>.</p>
            <div className="mt-6 flex items-end gap-4" aria-hidden>
              <div className="flex-1"><div className="h-14 rounded-t-lg bg-white/15" /><p className="mt-2 text-xs text-white/50">Today · ₹8 LPA</p></div>
              <TrendingUp className="mb-9 h-5 w-5 text-brand" />
              <div className="flex-1"><div className="h-32 rounded-t-lg bg-brand" /><p className="mt-2 text-xs text-white/50">Aspiration · ₹18 LPA</p></div>
            </div>
            <p className="mt-5 border-t border-white/10 pt-4 text-[12px] leading-relaxed text-white/50">This is an aspirational illustration, not a promise. Actual outcomes depend on your skills, experience, the role, the employer and interview performance. Finsckool does not guarantee employment or salary.</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {ROLES.map((r) => <div key={r.title} className="rounded-xl border border-line p-5"><h3 className="text-[15px] font-bold">{r.title}</h3><p className="mt-1.5 text-[13.5px] leading-relaxed text-ink-500">{r.d}</p></div>)}
          </div>
        </div>
      </Section>

      <Section eyebrow="Coverage" title="Finance domains covered" intro={`${a.totalQuestions} questions across six areas, mixing concepts, calculations and short case studies at beginner, intermediate and advanced levels.`} tone="surface">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {DOMAINS.map((d) => (
            <div key={d.title} className="rounded-xl border border-line bg-white p-5 shadow-card">
              <div className="flex items-center justify-between"><d.icon className="h-5 w-5 text-ink" aria-hidden /><span className="tabular rounded-md bg-surface px-2 py-0.5 text-[11px] font-semibold text-ink-500">{d.q} questions</span></div>
              <h3 className="mt-4 text-[15px] font-bold">{d.title}</h3>
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink-500">{d.d}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section eyebrow="What is measured" title="What will you be assessed on?">
        <div className="grid gap-8 lg:grid-cols-3">
          {[
            { t: 'Conceptual clarity', d: 'Do you understand why the numbers move the way they do across the three statements, valuation and deals?' },
            { t: 'Applied calculation', d: 'Can you compute margins, free cash flow, WACC, multiples and returns accurately under time pressure?' },
            { t: 'Practical judgement', d: 'Can you read a short case or data table and reach the conclusion an analyst would be expected to reach?' },
          ].map((x, i) => (
            <div key={x.t} className="border-t-2 border-ink pt-5"><p className="tabular font-display text-sm font-bold text-brand-700">0{i + 1}</p><h3 className="mt-2 text-lg font-bold">{x.t}</h3><p className="mt-2 text-[14px] leading-relaxed text-ink-500">{x.d}</p></div>
          ))}
        </div>
        <div className="mt-10 grid gap-4 rounded-xl border border-line bg-surface p-6 sm:grid-cols-4">
          {[[String(a.totalQuestions), 'Questions'], [`${a.durationMinutes} min`, 'Duration'], [String(a.totalMarks), 'Total marks'], [a.negativeMarking ? `−${a.negativeMarking}` : 'None', 'Negative marking']].map(([v, l]) => <div key={l}><p className="tabular font-display text-2xl font-extrabold text-ink-900">{v}</p><p className="text-[13px] text-ink-500">{l}</p></div>)}
        </div>
      </Section>

      <Section id="process" eyebrow="Assessment process" title="How the assessment works" intro="No scheduling and no waiting. Pay at 1:00 PM today and your access stays open until 1:00 PM tomorrow." tone="surface">
        <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {STEPS.map((s, i) => (
            <li key={s.t} className="relative rounded-xl border border-line bg-white p-5 shadow-card">
              <div className="flex items-center gap-3"><span className="tabular flex h-8 w-8 items-center justify-center rounded-full bg-brand text-[13px] font-bold text-ink-900">{i + 1}</span><s.icon className="h-4 w-4 text-ink-400" aria-hidden /></div>
              <h3 className="mt-4 text-[15px] font-bold">{s.t}</h3>
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink-500">{s.d.replace('50 questions in 45 minutes', `${a.totalQuestions} questions in ${a.durationMinutes} minutes`).replace('24 hours', `${a.accessHours} hours`)}</p>
            </li>
          ))}
        </ol>
        <div className="mt-6 flex gap-3 rounded-xl border border-line bg-white p-5">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-ink" aria-hidden />
          <p className="text-[13.5px] leading-relaxed text-ink-700"><span className="font-semibold text-ink-900">A fair, proctored test.</span> With your consent, the session uses your webcam and microphone and records events such as switching tabs or leaving full screen. Flags are reviewed by a person before any decision, and you can appeal. Requires a laptop or desktop.</p>
        </div>
      </Section>

      <Section eyebrow="Your report" title="Sample Career Readiness Report" intro="Every figure in your report comes from your own answers. Nothing is estimated or adjusted.">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <ul className="space-y-4">
            {[
              ['Overall score and readiness level', 'Your percentage score and the screening category it falls into.'],
              ['Subject-wise and difficulty-wise performance', 'Where you are strong and where marks were lost, down to the topic.'],
              ['Skill-gap analysis', 'The specific topics to revisit, ranked by priority.'],
              ['Recommended career path and next steps', 'Based on your results, your experience and the roles you told us you want.'],
              ['Downloadable PDF', 'Keep the report or share it with a mentor.'],
            ].map(([t, d]) => <li key={t} className="flex gap-3"><BadgeCheck className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" aria-hidden /><div><p className="text-[15px] font-semibold text-ink-900">{t}</p><p className="text-[13.5px] text-ink-500">{d}</p></div></li>)}
          </ul>
          <ReportPreview />
        </div>
      </Section>

      <Section eyebrow="After the assessment" title="Career pathways after assessment" intro="Your score places you in one of three provisional screening categories. They guide the conversation with your counsellor; they are not a universal hiring standard." tone="surface">
        <div className="grid gap-4 md:grid-cols-3">
          {PATHWAYS.map((p) => <div key={p.title} className={cn('rounded-xl border p-6', p.tone)}><p className="tabular text-[12px] font-semibold uppercase tracking-wider text-ink-500">{p.band}</p><h3 className="mt-2 text-lg font-bold">{p.title}</h3><p className="mt-2 text-[14px] leading-relaxed text-ink-700">{p.d}</p></div>)}
        </div>
        <p className="mt-5 text-[13px] text-ink-500">Where the report identifies genuine gaps, you may be recommended the optional, paid 90-Day Finance Career Accelerator. There is no obligation to enrol, and scores are never altered to recommend training.</p>
      </Section>

      <Section eyebrow="Benefits" title="What you gain">
        <div className="grid gap-5 md:grid-cols-2">
          {[
            { t: 'For working professionals', pts: ['Benchmark your skills against core finance role expectations before you apply', 'See exactly which technical gaps stand between you and a role change', 'A focused plan instead of a generic course', 'Strong scorers move straight to technical interviews and placement screening'] },
            { t: 'For students and freshers', pts: ['Find out how job-ready you are before placement season', 'Learn which subjects to prioritise in the time you have', 'Understand what analyst interviews actually test', 'A report you can discuss with a counsellor or mentor'] },
          ].map((b) => (
            <div key={b.t} className="rounded-xl border border-line p-6">
              <h3 className="text-lg font-bold">{b.t}</h3>
              <ul className="mt-4 space-y-2.5">{b.pts.map((p) => <li key={p} className="flex gap-2.5 text-[14px] text-ink-700"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden />{p}</li>)}</ul>
            </div>
          ))}
        </div>
      </Section>

      {(mentors.length > 0 || DEMO_MODE) && (
        <Section eyebrow="People" title="Mentors and faculty" tone="surface">
          {mentors.length ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{mentors.map((m) => <div key={m.name} className="rounded-xl border border-line bg-white p-5"><p className="flex items-center gap-1.5 text-[15px] font-bold">{m.name}<BadgeCheck className="h-4 w-4 text-info" aria-label="Verified" /></p><p className="mt-1 text-[13.5px] text-ink-500">{m.title}</p></div>)}</div>
          ) : (
            <div className="rounded-xl border border-dashed border-ink-300 bg-white p-6 text-[13.5px] text-ink-500"><span className="font-semibold text-ink-700">Preview note:</span> this section stays hidden on the live site until verified mentor and faculty profiles are added in Admin → Website CMS. No unverified profiles are shown.</div>
          )}
        </Section>
      )}
      {(outcomes.length > 0 || DEMO_MODE) && (
        <Section eyebrow="Outcomes" title="Student outcomes">
          {outcomes.length ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{outcomes.map((o) => <div key={o.name} className="rounded-xl border border-line p-5"><p className="flex items-center gap-1.5 text-[15px] font-bold">{o.name}<BadgeCheck className="h-4 w-4 text-info" aria-label="Verified" /></p><p className="mt-1 text-[13.5px] text-ink-500">{o.summary}</p></div>)}</div>
          ) : (
            <div className="rounded-xl border border-dashed border-ink-300 p-6 text-[13.5px] text-ink-500"><span className="font-semibold text-ink-700">Preview note:</span> verified student outcomes will appear here once they are added and marked verified in Admin → Website CMS. Testimonials and employer logos are never invented.</div>
          )}
        </Section>
      )}

      <Section id="pricing" eyebrow="Pricing" title="Assessment pricing" tone="surface">
        <div className="mx-auto grid max-w-4xl overflow-hidden rounded-2xl border border-line bg-white shadow-card md:grid-cols-[1fr_1.15fr]">
          <div className="bg-ink-900 p-8 text-white">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brand">Finance Career Assessment</p>
            <p className="tabular mt-4 font-display text-5xl font-extrabold">{fee}</p>
            <p className="mt-1 text-[13px] text-white/60">One-time fee · single attempt</p>
            <Link href="/register" className={buttonClass('primary', 'lg', 'mt-8 w-full')}>{cta}</Link>
            <p className="mt-4 text-[12px] leading-relaxed text-white/50">Optional paid training may be recommended based on your performance. You decide whether to enrol.</p>
          </div>
          <ul className="grid content-center gap-3 p-8">
            {[`${a.totalQuestions}-question, ${a.durationMinutes}-minute proctored assessment`, `${a.accessHours}-hour flexible access from the moment you pay`, 'Instant confirmation on WhatsApp and email', 'Personalised Career Readiness Report with PDF download', 'Subject-wise and difficulty-wise skill-gap analysis', 'One career counselling session to review your report'].map((x) => <li key={x} className="flex gap-2.5 text-[14px] text-ink-700"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden />{x}</li>)}
          </ul>
        </div>
      </Section>

      <Section id="faqs" eyebrow="FAQs" title="Frequently asked questions">
        <div className="mx-auto max-w-3xl divide-y divide-line rounded-xl border border-line">
          {cms.faqs.map((f, i) => (
            <div key={f.q}>
              <h3><button className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-[15px] font-semibold text-ink-900 hover:bg-surface/60" aria-expanded={openFaq === i} aria-controls={`faq-${i}`} onClick={() => setOpenFaq(openFaq === i ? null : i)}>{f.q}<ChevronDown className={cn('h-4 w-4 shrink-0 text-ink-400 transition-transform', openFaq === i && 'rotate-180')} aria-hidden /></button></h3>
              <div id={`faq-${i}`} hidden={openFaq !== i} className="px-5 pb-5 text-[14px] leading-relaxed text-ink-500">{f.a}</div>
            </div>
          ))}
        </div>
      </Section>

      <section className="bg-ink-900 py-16">
        <div className="container-page flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div><h2 className="text-[26px] font-bold text-white sm:text-[30px]">Find out where you stand.</h2><p className="mt-2 max-w-xl text-[15px] text-white/60">{a.durationMinutes} minutes, {fee}, and a report that tells you exactly what to work on next.</p></div>
          <Link href="/register" className={buttonClass('primary', 'lg')}>{cta}<ArrowRight className="h-4 w-4" /></Link>
        </div>
      </section>
    </>
  );
}
