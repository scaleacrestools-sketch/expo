import Image from "next/image";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  BookOpenCheck,
  Briefcase,
  Check,
  ClipboardCheck,
  FileSpreadsheet,
  Gauge,
  GraduationCap,
  Handshake,
  Linkedin,
  MessagesSquare,
  Mic,
  Phone,
  Route,
  Scale,
  ShieldCheck,
  Sparkles,
  UserCheck,
  UserRoundCog,
  X,
} from "lucide-react";
import { SignupForm } from "@/components/placement-track/SignupForm";
import {
  AUDIENCE,
  BENEFITS,
  CERTIFICATE,
  COMPARE,
  DIFFERENT,
  FAQS,
  FEE,
  HERO,
  HIRING,
  MENTOR,
  MENTOR_CHECKS,
  OUTCOMES,
  PLACED,
  SKILLS,
  STORY,
} from "@/content/placement-track";
import { CONTACT, PT_STEPS, formatINR } from "@/lib/placement-track/config";
import { siteHref } from "@/lib/site";
import { Accordion, ApplyLink, CALLBACK_TITLE, COUNSELLING_TITLE, EnquiryButton } from "./Interactive";
import { Roadmap } from "./Roadmap";

const ctaPrimary =
  "group inline-flex h-13 items-center justify-center gap-2 rounded-full bg-ink-900 px-7 text-base font-semibold text-gold-300 transition hover:bg-ink-950 hover:shadow-lift active:scale-[0.98]";
const ctaGold =
  "group inline-flex h-13 items-center justify-center gap-2 rounded-full bg-gold-500 px-7 text-base font-semibold text-ink-950 shadow-gold transition hover:bg-gold-400 active:scale-[0.98]";
const arrow = <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden />;

function SectionHead({ eyebrow, title, sub, center, dark }: { eyebrow: string; title: React.ReactNode; sub?: React.ReactNode; center?: boolean; dark?: boolean }) {
  return (
    <div className={center ? "mx-auto max-w-3xl text-center" : "max-w-2xl"} data-reveal>
      <p className="eyebrow">
        <span className={`h-px w-6 ${dark ? "bg-gold-300/60" : "bg-gold-600/60"}`} aria-hidden />
        {eyebrow}
      </p>
      <h2 className={`mt-4 text-[32px] font-bold leading-[1.08] tracking-[-0.025em] sm:text-[42px] lg:text-[48px] ${dark ? "text-white" : "text-ink-900"}`}>{title}</h2>
      {sub && <p className={`mt-4 text-[17px] leading-relaxed ${dark ? "text-white/70" : "text-ink-600"}`}>{sub}</p>}
    </div>
  );
}

/* ============================== HERO ============================== */

export function Hero() {
  return (
    <section className="on-dark relative overflow-hidden bg-ink-950 text-white" aria-labelledby="hero-title">
      <div className="bg-ledger-dark absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent_85%)]" aria-hidden />
      <div className="absolute -right-40 -top-40 h-[640px] w-[640px] rounded-full bg-gold-500/[0.13] blur-[120px]" aria-hidden />
      <div className="container-x relative grid gap-10 pb-16 pt-10 sm:pt-14 lg:grid-cols-[1.1fr_minmax(0,500px)] lg:items-center lg:gap-14 lg:pb-24 lg:pt-16">
        <div className="animate-rise">
          <p className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-white/80">
            <span className="h-1.5 w-1.5 rounded-full bg-gold-400" aria-hidden />
            {HERO.eyebrow}
          </p>
          <h1 id="hero-title" className="mt-6 text-[40px] font-bold leading-[1.02] tracking-[-0.035em] xs:text-[44px] sm:text-[56px] lg:text-[64px]">
            {HERO.title[0]}
            <br />
            <span className="accent font-medium text-gold-300">{HERO.title[1]}</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/75">
            For people who have <strong className="font-semibold text-white">already learned finance</strong>. We fix your gaps and take you to a{" "}
            <strong className="font-semibold text-white">placement in 3–4 months</strong>.
          </p>
          <ul className="mt-7 space-y-3">
            {HERO.bullets.map((b) => (
              <li key={b.bold} className="flex items-start gap-3 text-[15px] text-white/75">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gold-500 text-ink-950" aria-hidden>
                  <Check className="h-3 w-3" strokeWidth={3} />
                </span>
                <span>
                  <strong className="font-semibold text-white">{b.bold}</strong> {b.rest}
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-8 hidden flex-wrap items-center gap-x-6 gap-y-4 lg:flex">
            <MentoredBy />
            <HeroStats />
          </div>
        </div>

        <div className="relative animate-rise [animation-delay:120ms]">
          <SignupForm />
        </div>

        <div className="space-y-5 lg:hidden">
          <MentoredBy />
          <HeroStats />
        </div>
      </div>

      <HiringStrip />
    </section>
  );
}

function MentoredBy() {
  return (
    <div className="flex items-center gap-3">
      <span className="text-xs font-medium uppercase tracking-[0.16em] text-white/55">Mentored by analysts from</span>
      <span className="flex items-center gap-2">
        {[
          { src: "/assets/lp/logo-tpg.svg", alt: "TPG Capital" },
          { src: "/assets/lp/logo-marketone.svg", alt: "MarketOne" },
        ].map((l) => (
          <span key={l.alt} className="flex h-9 items-center rounded-lg bg-white px-2.5">
            <Image src={l.src} alt={l.alt} width={64} height={22} className="h-5 w-auto" />
          </span>
        ))}
      </span>
    </div>
  );
}

function HeroStats() {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
      <div className="flex items-center gap-3">
        <Image src="/assets/image/home/hero-img/hero-testimonials.png" alt="Finsckool learners" width={120} height={30} className="h-8 w-auto" />
        <p className="text-sm text-white/75">
          <strong className="font-semibold text-white">{HERO.stat.students} students</strong> trained · <strong className="font-semibold text-white">{HERO.stat.placed}</strong> placed
        </p>
      </div>
      <EnquiryButton
        formTitle={COUNSELLING_TITLE}
        location="hero"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-gold-300 underline decoration-gold-300/40 underline-offset-4 transition hover:decoration-gold-300"
      >
        <MessagesSquare className="h-4 w-4" aria-hidden /> Talk to us first
      </EnquiryButton>
    </div>
  );
}

function HiringStrip() {
  const logos = [...HIRING, ...HIRING];
  return (
    <div className="relative border-t border-white/10 bg-ink-950">
      <div className="container-x flex flex-col gap-4 py-6 md:flex-row md:items-center md:gap-8">
        <p className="shrink-0 text-[11px] font-semibold uppercase tracking-[0.22em] text-gold-300">Our students work at</p>
        <div className="relative min-w-0 flex-1 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)] motion-reduce:[mask-image:none]">
          <ul className="flex w-max animate-marquee gap-3 hover:[animation-play-state:paused] motion-reduce:w-auto motion-reduce:animate-none motion-reduce:flex-wrap" aria-label="Companies where Finsckool students work">
            {logos.map((l, i) => (
              <li key={`${l.name}-${i}`} aria-hidden={i >= HIRING.length || undefined} className="flex h-12 w-32 shrink-0 items-center justify-center rounded-xl bg-white px-4 motion-reduce:[&:nth-child(n+9)]:hidden">
                <Image src={l.src} alt={i < HIRING.length ? l.name : ""} width={120} height={40} className="max-h-7 w-auto object-contain" />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

/* ============================== AUDIENCE + STORY ============================== */

export function Audience() {
  return (
    <section id="stories" className="relative bg-cream-100 py-20 sm:py-28" aria-labelledby="audience-title">
      <div className="container-x grid gap-12 lg:grid-cols-[1fr_1.05fr] lg:items-center lg:gap-16">
        <div>
          <div data-reveal>
            <p className="eyebrow">
              <span className="h-px w-6 bg-gold-600/60" aria-hidden />
              Who this track is for
            </p>
            <h2 id="audience-title" className="mt-4 text-[32px] font-bold leading-[1.08] tracking-[-0.025em] text-ink-900 sm:text-[44px]">
              You have done the learning. <span className="accent text-gold-700">Now get the job.</span>
            </h2>
          </div>
          <ol className="mt-8 space-y-3">
            {AUDIENCE.map((a, i) => (
              <li key={a.title} data-reveal className="flex gap-5 rounded-2xl border border-line bg-white p-5 shadow-[0_1px_0_rgb(20_20_20/0.02)] sm:p-6">
                <span className="text-sm font-bold text-gold-700 tabular">0{i + 1}</span>
                <div>
                  <h3 className="text-lg font-semibold text-ink-900">{a.title}</h3>
                  <p className="mt-1 text-[15px] leading-relaxed text-ink-600">{a.body}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-6 text-[15px] text-ink-600" data-reveal>
            New to finance? Start with our{" "}
            <a href={siteHref("/programs/ib-program")} className="inline-flex items-center gap-0.5 font-semibold text-ink-900 underline decoration-gold-500 underline-offset-4 hover:decoration-ink-900">
              6-month IB & Equity Research Program <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
            </a>
          </p>
        </div>

        <figure data-reveal className="relative overflow-hidden rounded-[1.75rem] bg-ink-950 text-white shadow-lift">
          <div className="grid sm:grid-cols-[minmax(0,0.85fr)_1fr]">
            <div className="relative aspect-[4/4.2] bg-gradient-to-b from-gold-300 to-gold-500 sm:aspect-auto">
              <Image src="/assets/image/home/hero-img/placements/anurag-giri.png" alt="Anurag Giri, placed at Sundae Capital Advisors" fill sizes="(min-width: 640px) 300px, 100vw" className="object-cover object-top" />
              <span className="absolute bottom-4 left-4 rounded-full bg-ink-950 px-3 py-1.5 text-xs font-semibold text-gold-300">{STORY.badge}</span>
            </div>
            <div className="flex flex-col p-6 sm:p-8">
              <p className="eyebrow">Real story</p>
              <blockquote className="mt-4 flex-1 text-[19px] font-medium leading-[1.45] text-white sm:text-[21px]">
                “I thought a Masters from London would make the job easy. Back in India, the finance market was different.{" "}
                <span className="accent text-gold-300">{STORY.highlight}</span> That was my turning point.”
              </blockquote>
              <figcaption className="mt-6 flex items-center justify-between gap-4 border-t border-white/10 pt-5">
                <span>
                  <span className="block font-semibold">{STORY.name}</span>
                  <span className="block text-sm text-white/60">{STORY.meta}</span>
                </span>
                <span className="flex h-10 shrink-0 items-center rounded-lg bg-white px-2.5">
                  <Image src="/assets/image/home/hero-img/placements/sundae-logo.png" alt="Sundae Capital Advisors" width={82} height={24} className="h-6 w-auto max-w-none" />
                </span>
              </figcaption>
            </div>
          </div>
        </figure>
      </div>
    </section>
  );
}

/* ============================== DIFFERENT + COMPARE ============================== */

export function Different() {
  return (
    <section className="bg-white py-20 sm:py-28" aria-labelledby="different-title">
      <div className="container-x">
        <div className="mx-auto max-w-3xl text-center" data-reveal>
          <p className="eyebrow">
            <span className="h-px w-6 bg-gold-600/60" aria-hidden />
            How we are different
          </p>
          <p className="mt-5 text-sm text-ink-500">
            <span className="mr-2 rounded bg-danger-50 px-1.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-danger-600">What others say</span>
            <s className="decoration-danger-600/60">{DIFFERENT.others}</s>
          </p>
          <h2 id="different-title" className="mt-4 text-[40px] font-bold leading-none tracking-[-0.03em] text-ink-900 sm:text-[60px]">
            {DIFFERENT.title[0]} <span className="accent text-gold-700">{DIFFERENT.title[1]}</span>
          </h2>
          <p className="mt-5 text-[17px] text-ink-600">
            We <strong className="font-semibold text-ink-900">never ask you to buy a course first</strong>. Pehle apply karo, phir decide karo.
          </p>
        </div>

        <div className="mx-auto mt-12 grid max-w-4xl gap-4 md:grid-cols-2">
          <div data-reveal className="rounded-[var(--radius-card)] border border-line bg-cream-100 p-6 sm:p-8">
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-ink-500">Most institutes</h3>
            <ul className="mt-5 space-y-3.5">
              {DIFFERENT.most.map((m) => (
                <li key={m} className="flex items-start gap-3 text-[15px] text-ink-600">
                  <X className="mt-0.5 h-4 w-4 shrink-0 text-danger-600" aria-label="No:" />
                  {m}
                </li>
              ))}
            </ul>
          </div>
          <div data-reveal className="on-dark relative overflow-hidden rounded-[var(--radius-card)] bg-ink-950 p-6 text-white shadow-lift sm:p-8">
            <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-gold-500/20 blur-3xl" aria-hidden />
            <h3 className="relative text-xs font-semibold uppercase tracking-[0.2em] text-gold-300">Placement Track</h3>
            <ul className="relative mt-5 space-y-3.5">
              {DIFFERENT.track.map((m) => (
                <li key={m} className="flex items-start gap-3 text-[15px] text-white/85">
                  <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-gold-500 text-ink-950" aria-hidden>
                    <Check className="h-2.5 w-2.5" strokeWidth={3.5} />
                  </span>
                  {m}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

function CompareValue({ v, ours, invert }: { v: string | boolean; ours?: boolean; invert?: boolean }) {
  if (typeof v === "string") return <span className={ours ? "font-semibold text-ink-900" : "text-ink-600"}>{v}</span>;
  const good = invert ? !v : v;
  return (
    <span className={`inline-flex items-center gap-1.5 font-semibold ${good ? "text-success-600" : "text-ink-500"}`}>
      {good ? <Check className="h-4 w-4" strokeWidth={3} aria-hidden /> : <X className="h-4 w-4" aria-hidden />}
      {v ? "Yes" : "No"}
    </span>
  );
}

export function Compare() {
  const cols = COMPARE.columns;
  return (
    <section className="relative overflow-hidden bg-cream-200 py-20 sm:py-28" aria-labelledby="compare-title">
      <div className="bg-ledger absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" aria-hidden />
      <div className="container-x relative">
        <SectionHead
          center
          eyebrow="Compare"
          title={
            <span id="compare-title">
              A course teaches you again. <span className="accent text-gold-700">This track gets you placed.</span>
            </span>
          }
          sub={
            <>
              Other programs are good <strong className="font-semibold text-ink-900">if you are starting from zero</strong>. If you have already learned, here is the difference.
            </>
          }
        />

        {/* Desktop table */}
        <div data-reveal className="mt-12 hidden overflow-hidden rounded-[var(--radius-card)] border border-line bg-white shadow-card md:block">
          <table className="w-full table-fixed border-collapse text-left text-sm">
            <caption className="sr-only">Placement Track compared with other finance programs</caption>
            <thead>
              <tr>
                <th scope="col" className="w-[22%] p-5 align-bottom text-xs font-semibold uppercase tracking-[0.16em] text-ink-500">
                  What you get
                </th>
                {cols.map((c) => (
                  <th key={c.name} scope="col" className={`p-5 align-bottom ${c.ours ? "bg-ink-950 text-white" : ""}`}>
                    <span className={`mb-3 inline-flex h-10 items-center ${c.ours ? "" : "rounded-lg bg-ink-900 px-2.5"}`}>
                      <Image src={c.logo} alt="" width={110} height={36} className="h-7 w-auto max-w-[104px] object-contain" />
                    </span>
                    <span className={`block font-semibold ${c.ours ? "text-gold-300" : "text-ink-900"}`}>{c.name}</span>
                    <span className={`block text-xs font-normal ${c.ours ? "text-white/60" : "text-ink-500"}`}>{c.program}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {COMPARE.rows.map((r) => (
                <tr key={r.label} className="border-t border-line-soft">
                  <th scope="row" className="p-5 font-semibold text-ink-900">
                    {r.label}
                  </th>
                  {r.values.map((v, i) => (
                    <td key={i} className={`p-5 ${i === 0 ? "bg-gold-50" : ""}`}>
                      <CompareValue v={v} ours={i === 0} invert={r.invert} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile: compact table, sticky row labels, swipe for competitors */}
        <div className="mt-10 md:hidden" data-reveal>
          <p className="mb-2 text-right text-xs font-medium text-ink-500" aria-hidden>
            Swipe to compare →
          </p>
          <div className="overflow-x-auto rounded-2xl border border-line bg-white shadow-card [scrollbar-width:thin]" tabIndex={0} role="region" aria-label="Comparison table, scroll horizontally">
            <table className="w-[640px] border-collapse text-left text-[13px]">
              <caption className="sr-only">Placement Track compared with other finance programs</caption>
              <thead>
                <tr>
                  <th scope="col" className="sticky left-0 z-10 w-[118px] bg-white p-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-500">
                    What you get
                  </th>
                  {cols.map((c) => (
                    <th key={c.name} scope="col" className={`p-3 align-bottom font-semibold ${c.ours ? "bg-ink-950 text-gold-300" : "text-ink-900"}`}>
                      {c.name}
                      <span className={`block text-[11px] font-normal ${c.ours ? "text-white/60" : "text-ink-500"}`}>{c.program}</span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {COMPARE.rows.map((r) => (
                  <tr key={r.label} className="border-t border-line-soft">
                    <th scope="row" className="sticky left-0 z-10 bg-white p-3 font-semibold leading-snug text-ink-900 shadow-[1px_0_0_var(--color-line-soft)]">
                      {r.label}
                    </th>
                    {r.values.map((v, i) => (
                      <td key={i} className={`p-3 leading-snug ${i === 0 ? "bg-gold-50" : ""}`}>
                        <CompareValue v={v} ours={i === 0} invert={r.invert} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <p className="mx-auto mt-6 max-w-3xl text-center text-xs leading-relaxed text-ink-500">{COMPARE.note}</p>
      </div>
    </section>
  );
}

/* ============================== ADMISSIONS ============================== */

const checkIcons = [FileSpreadsheet, Scale, BookOpenCheck, Mic];
const stepIcons = [ClipboardCheck, UserCheck, Route, Briefcase];

export function Admissions() {
  return (
    <section id="how-it-works" className="on-dark relative overflow-hidden bg-ink-950 py-20 text-white sm:py-28" aria-labelledby="admissions-title">
      <div className="bg-ledger-dark absolute inset-0 opacity-70" aria-hidden />
      <div className="container-x relative">
        <div className="grid gap-10 lg:grid-cols-[1fr_auto] lg:items-end">
          <SectionHead
            dark
            eyebrow="Selection process"
            title={
              <span id="admissions-title">
                No entrance test. <span className="accent text-gold-300">A real mentor reviews you.</span>
              </span>
            }
            sub={
              <>
                You fill a short application. Then an industry mentor speaks to you <strong className="font-semibold text-white">one-to-one</strong> and tells you{" "}
                <strong className="font-semibold text-white">honestly</strong> where you stand.
              </>
            }
          />
          <div data-reveal className="flex max-w-sm items-start gap-3 rounded-2xl border border-gold-300/25 bg-gold-300/[0.07] p-4 text-sm text-white/80">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-gold-300" aria-hidden />
            <p>
              <strong className="font-semibold text-white">We are selective on purpose.</strong> We enrol only people we are confident we can place.
            </p>
          </div>
        </div>

        <ol className="relative mt-14 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {PT_STEPS.map((s, i) => {
            const Icon = stepIcons[i];
            return (
              <li key={s.title} data-reveal className="group relative rounded-[var(--radius-card)] border border-white/10 bg-white/[0.03] p-5 transition sm:p-6 hover:border-gold-300/40 hover:bg-white/[0.05]">
                <div className="flex items-center justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gold-500 text-ink-950">
                    <Icon className="h-5 w-5" aria-hidden />
                  </span>
                  <span className="text-[44px] font-bold leading-none text-white/[0.08] tabular" aria-hidden>
                    0{i + 1}
                  </span>
                </div>
                <h3 className="mt-4 text-lg font-semibold sm:mt-6">
                  <span className="sr-only">Step {i + 1}: </span>
                  {s.title}
                </h3>
                <p className="mt-2 text-[15px] leading-relaxed text-white/65">{s.body}</p>
              </li>
            );
          })}
        </ol>

        <div className="mt-16 grid gap-8 border-t border-white/10 pt-12 lg:grid-cols-[280px_1fr]">
          <div data-reveal>
            <h3 className="text-xs font-semibold uppercase tracking-[0.22em] text-gold-300">What the mentor looks at</h3>
            <p className="mt-3 text-[15px] leading-relaxed text-white/65">Bring your models, reports and CV to the call. This is what decides your custom plan.</p>
            <ApplyLink location="admissions" className={`${ctaGold} mt-6`}>
              Start my free application {arrow}
            </ApplyLink>
          </div>
          <ul className="grid gap-px overflow-hidden rounded-[var(--radius-card)] border border-white/10 bg-white/10 sm:grid-cols-2">
            {MENTOR_CHECKS.map((c, i) => {
              const Icon = checkIcons[i];
              return (
                <li key={c.title} data-reveal className="bg-ink-950 p-6">
                  <Icon className="h-6 w-6 text-gold-300" aria-hidden />
                  <h4 className="mt-4 font-semibold">{c.title}</h4>
                  <p className="mt-1.5 text-sm leading-relaxed text-white/65">{c.body}</p>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}

/* ============================== BENEFITS ============================== */

const benefitIcons = [UserRoundCog, Gauge, Linkedin, Mic, Handshake, BadgeCheck];

export function Benefits() {
  return (
    <section className="bg-cream-100 py-20 sm:py-28" aria-labelledby="benefits-title">
      <div className="container-x">
        <div className="grid gap-6 lg:grid-cols-2 lg:items-end">
          <SectionHead eyebrow="What you get" title={<span id="benefits-title">Everything points at one thing: <span className="accent text-gold-700">your placement</span></span>} />
          <p className="max-w-md text-[17px] leading-relaxed text-ink-600 lg:justify-self-end" data-reveal>
            No generic syllabus to sit through. Mentor time, portfolio work and interview practice — aimed at analyst roles.
          </p>
        </div>
        <ul className="mt-12 grid gap-px overflow-hidden rounded-[var(--radius-card)] border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
          {BENEFITS.map((b, i) => {
            const Icon = benefitIcons[i];
            return (
              <li key={b.title} data-reveal className="group flex gap-4 bg-cream-50 p-5 transition-colors hover:bg-white sm:block sm:p-8">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-line bg-white text-gold-700 transition group-hover:border-gold-500 group-hover:bg-gold-500 group-hover:text-ink-950">
                  <Icon className="h-5 w-5" aria-hidden />
                </span>
                <div>
                  <h3 className="text-lg font-semibold text-ink-900 sm:mt-5">{b.title}</h3>
                  <p className="mt-1 text-[15px] leading-relaxed text-ink-600 sm:mt-2">{b.body}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/* ============================== CURRICULUM ============================== */

export function Curriculum() {
  return (
    <section id="curriculum" className="bg-white py-20 sm:py-28" aria-labelledby="curriculum-title">
      <div className="container-x">
        <div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
          <SectionHead
            eyebrow="Your learning journey"
            title={
              <span id="curriculum-title">
                Your <span className="accent text-gold-700">Investment Banking</span> learning roadmap
              </span>
            }
            sub="The full curriculum behind the track. After your profile review, your mentor builds your plan from it — you skip everything you already know."
          />
          <dl className="flex gap-2" data-reveal>
            {[
              ["20", "Weeks"],
              ["7", "Phases"],
              ["10", "Modules"],
            ].map(([n, l]) => (
              <div key={l} className="min-w-[88px] rounded-2xl border border-line bg-cream-100 px-4 py-3 text-center">
                <dt className="sr-only">{l}</dt>
                <dd className="text-2xl font-bold text-ink-900 tabular">{n}</dd>
                <dd className="text-xs font-medium text-ink-500" aria-hidden>
                  {l}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="mt-10 rounded-[var(--radius-card)] border border-line bg-cream-100 p-5 sm:p-6" data-reveal>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ink-500">Skills covered</p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {SKILLS.map((s) => (
              <li key={s} className="rounded-full border border-line bg-white px-3 py-1.5 text-[13px] font-medium text-ink-600">
                {s}
              </li>
            ))}
          </ul>
          <p className="mt-4 flex items-start gap-2 border-t border-line pt-4 text-sm text-ink-600">
            <GraduationCap className="mt-0.5 h-4 w-4 shrink-0 text-gold-700" aria-hidden />
            <span>
              <strong className="font-semibold text-ink-900">You don&apos;t need an MBA/CFA to get into Investment Banking.</strong> All you need is the right concepts, a good
              network, industry-relevant skills, a certified mentor, and real experience in the field.
            </span>
          </p>
        </div>

        <div className="mt-10">
          <Roadmap />
        </div>

        <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row" data-reveal>
          <ApplyLink location="curriculum" className={ctaPrimary}>
            Start my free application {arrow}
          </ApplyLink>
          <EnquiryButton
            formTitle={CALLBACK_TITLE}
            location="curriculum"
            className="inline-flex h-13 items-center gap-2 rounded-full border border-ink-900/15 bg-white px-6 font-semibold text-ink-900 transition hover:border-ink-900/40"
          >
            <Phone className="h-4 w-4" aria-hidden /> Request a callback
          </EnquiryButton>
        </div>
      </div>
    </section>
  );
}

/* ============================== OUTCOMES + MENTOR ============================== */

export function Outcomes() {
  return (
    <section id="outcomes" className="on-dark relative overflow-hidden bg-ink-950 py-20 text-white sm:py-28" aria-labelledby="outcomes-title">
      <div className="absolute -left-40 bottom-0 h-[520px] w-[520px] rounded-full bg-gold-500/[0.10] blur-[120px]" aria-hidden />
      <div className="container-x relative">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:items-center">
          <div>
            <SectionHead
              dark
              eyebrow="Your future job title"
              title={<span id="outcomes-title">{OUTCOMES.role}</span>}
              sub={OUTCOMES.roleSub}
            />
            <dl className="mt-10 grid grid-cols-2 gap-px overflow-hidden rounded-[var(--radius-card)] border border-white/10 bg-white/10">
              {[OUTCOMES.average, OUTCOMES.highest].map((o) => (
                <div key={o.label} className="bg-ink-950 p-6 sm:p-7" data-reveal>
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold-300">{o.label}</dt>
                  <dd className="mt-3 flex items-baseline gap-1.5 tabular">
                    <span className="text-2xl font-semibold text-white/60">₹</span>
                    <span className="text-[56px] font-bold leading-none tracking-tight sm:text-[64px]">{o.value}</span>
                    <span className="text-lg font-semibold text-white/60">LPA</span>
                  </dd>
                  <dd className="mt-2 text-sm text-white/60">{o.sub}</dd>
                </div>
              ))}
            </dl>
          </div>

          <ul className="grid grid-cols-2 gap-3 sm:gap-4">
            {PLACED.map((p, i) => (
              <li key={p.name} data-reveal className={`overflow-hidden rounded-[var(--radius-card)] border border-white/10 bg-white/[0.04] ${i === 1 ? "sm:translate-y-10" : ""}`}>
                <div className="relative aspect-[4/3.4] bg-gradient-to-b from-gold-300 to-gold-500">
                  <Image src={p.photo} alt={`${p.name}, ${p.role}`} fill sizes="(min-width: 640px) 280px, 50vw" className="object-cover object-top" />
                  <span className="absolute left-3 top-3 rounded-full bg-ink-950 px-2.5 py-1 text-xs font-bold text-gold-300 tabular sm:left-4 sm:top-4 sm:px-3 sm:text-sm">{p.ctc}</span>
                </div>
                <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
                  <div>
                    <p className="font-semibold leading-tight">{p.name}</p>
                    <p className="mt-0.5 text-[13px] text-white/60 sm:text-sm">{p.role}</p>
                  </div>
                  <span className="flex h-9 w-fit shrink-0 items-center rounded-lg bg-white px-2">
                    <Image src={p.logo} alt={p.company} width={80} height={28} className="h-5 w-auto max-w-none" />
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

export function Mentor() {
  return (
    <section className="bg-cream-200 py-20 sm:py-28" aria-labelledby="mentor-title">
      <div className="container-x grid gap-10 lg:grid-cols-[400px_1fr] lg:items-center lg:gap-16">
        <div data-reveal className="relative mx-auto w-full max-w-[300px] sm:max-w-[400px]">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[1.75rem] bg-gradient-to-b from-gold-300 via-gold-400 to-gold-600">
            <Image src={MENTOR.photo} alt={MENTOR.name} fill sizes="400px" className="object-cover object-top" />
          </div>
          <div className="absolute -bottom-5 left-5 right-5 flex items-center justify-between rounded-2xl bg-white px-4 py-3 shadow-card">
            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-500">Experience at</span>
            <span className="flex items-center gap-3">
              <Image src="/assets/lp/logo-tpg.svg" alt="TPG Capital" width={56} height={20} className="h-5 w-auto" />
              <Image src="/assets/lp/logo-marketone.svg" alt="MarketOne" width={70} height={20} className="h-5 w-auto" />
            </span>
          </div>
        </div>
        <div className="pt-6 lg:pt-0">
          <div data-reveal>
            <p className="eyebrow">
              <span className="h-px w-6 bg-gold-600/60" aria-hidden />
              Lead mentor
            </p>
            <h2 id="mentor-title" className="mt-4 text-[36px] font-bold tracking-[-0.025em] text-ink-900 sm:text-[48px]">
              {MENTOR.name}
            </h2>
            <p className="mt-2 text-lg text-ink-600">{MENTOR.tagline}</p>
          </div>
          <ul className="mt-6 flex flex-wrap gap-2" data-reveal>
            {MENTOR.facts.map((f) => (
              <li key={f} className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3.5 py-1.5 text-sm font-medium text-ink-900">
                <Sparkles className="h-3.5 w-3.5 text-gold-700" aria-hidden /> {f}
              </li>
            ))}
          </ul>
          <blockquote data-reveal className="mt-8 border-l-2 border-gold-500 pl-5 text-[17px] leading-relaxed text-ink-600 sm:text-lg">
            “{MENTOR.quote}”
          </blockquote>
          <p className="mt-6 text-sm font-medium text-ink-500" data-reveal>
            Learn directly from Nikhil & the Finsckool team.
          </p>
        </div>
      </div>
    </section>
  );
}

/* ============================== FEE + CERTIFICATE ============================== */

export function FeeAndCertificate() {
  return (
    <section id="fee" className="bg-white py-20 sm:py-28" aria-labelledby="fee-title">
      <div className="container-x">
        <SectionHead
          center
          eyebrow="Program fee"
          title={
            <span id="fee-title">
              One fee. <span className="accent text-gold-700">Two ways to pay.</span>
            </span>
          }
          sub={FEE.note}
        />
        <div className="mx-auto mt-12 grid max-w-5xl gap-5 lg:grid-cols-[1.15fr_1fr]">
          <div data-reveal className="on-dark relative overflow-hidden rounded-[1.75rem] bg-ink-950 p-7 text-white shadow-lift sm:p-9">
            <div className="bg-ledger-dark absolute inset-0" aria-hidden />
            <div className="relative">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold-300">Total program fee</p>
              <p className="mt-3 flex items-baseline gap-2 tabular">
                <span className="text-[56px] font-bold leading-none tracking-tight sm:text-[68px]">₹{formatINR(FEE.amount)}</span>
                <span className="text-lg font-semibold text-gold-300">+ GST</span>
              </p>
              <div className="mt-8 grid gap-3 sm:grid-cols-2">
                {FEE.options.map((o) => (
                  <div key={o.title} className="rounded-2xl border border-white/12 bg-white/[0.04] p-5">
                    <p className="font-semibold">{o.title}</p>
                    <p className="mt-1 text-sm text-white/65">{o.body}</p>
                  </div>
                ))}
              </div>
              <p className="mt-5 flex items-start gap-2 text-sm text-white/65">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-gold-300" aria-hidden />
                {FEE.emi}
              </p>
              <ApplyLink location="fee" className={`${ctaGold} mt-8 w-full sm:w-auto`}>
                Start my application {arrow}
              </ApplyLink>
            </div>
          </div>

          <div data-reveal className="flex flex-col rounded-[1.75rem] border border-line bg-cream-100 p-7 sm:p-9">
            <p className="eyebrow">Get certified</p>
            <div className="relative mt-5 overflow-hidden rounded-2xl border border-gold-600/25 bg-white p-6 shadow-card" aria-hidden>
              <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-ink-900 via-gold-500 to-ink-900" />
              <div className="flex items-start justify-between">
                <span className="inline-flex rounded-md bg-ink-900 px-2 py-1">
                  <Image src="/assets/image/logo.webp" alt="" width={90} height={26} className="h-4 w-auto" />
                </span>
                <BadgeCheck className="h-7 w-7 text-gold-600" />
              </div>
              <p className="mt-5 text-[11px] font-semibold uppercase tracking-[0.2em] text-ink-500">Certificate of completion</p>
              <p className="mt-1 font-semibold leading-snug text-ink-900">Finance Career Advancement &amp; Placement Track</p>
              <div className="mt-5 flex items-end justify-between border-t border-dashed border-line pt-3 text-[10px] uppercase tracking-wider text-ink-400">
                <span>Verified</span>
                <span>finsckool.com</span>
              </div>
            </div>
            <p className="mt-6 text-[15px] leading-relaxed text-ink-600">{CERTIFICATE.body}</p>
            <ul className="mt-5 space-y-2.5">
              {CERTIFICATE.points.map((p) => (
                <li key={p} className="flex items-start gap-2.5 text-[15px] text-ink-900">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-gold-700" strokeWidth={3} aria-hidden />
                  {p}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ============================== FAQ + FINAL CTA ============================== */

export function Faq() {
  return (
    <section id="faq" className="bg-cream-100 py-20 sm:py-28" aria-labelledby="faq-title">
      <div className="container-x grid gap-10 lg:grid-cols-[360px_1fr] lg:gap-16">
        <div className="contents lg:block lg:sticky lg:top-28 lg:self-start">
          <div data-reveal>
          <p className="eyebrow">
            <span className="h-px w-6 bg-gold-600/60" aria-hidden />
            FAQs
          </p>
          <h2 id="faq-title" className="mt-4 text-[32px] font-bold leading-[1.08] tracking-[-0.025em] text-ink-900 sm:text-[44px]">
            Frequently asked <span className="accent text-gold-700">questions</span>
          </h2>
          </div>
          <div data-reveal className="order-last rounded-2xl border border-line bg-white p-5 lg:mt-8">
            <p className="font-semibold text-ink-900">Still deciding?</p>
            <p className="mt-1 text-sm text-ink-600">Talk to a counsellor before you apply. It&apos;s free.</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <EnquiryButton formTitle={COUNSELLING_TITLE} location="faq" className="inline-flex h-10 items-center gap-1.5 rounded-full bg-ink-900 px-4 text-sm font-semibold text-gold-300">
                <MessagesSquare className="h-4 w-4" aria-hidden /> Talk to us
              </EnquiryButton>
              <a href={CONTACT.phoneHref} className="inline-flex h-10 items-center gap-1.5 rounded-full border border-ink-900/15 px-4 text-sm font-semibold text-ink-900">
                <Phone className="h-4 w-4" aria-hidden /> Call
              </a>
            </div>
            <a href={siteHref("/about-us")} className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-gold-700 underline decoration-gold-500/50 underline-offset-4">
              Know more about us <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
            </a>
          </div>
        </div>
        <div data-reveal>
          <Accordion items={FAQS} />
        </div>
      </div>
    </section>
  );
}

export function FinalCta() {
  return (
    <section id="final-cta" className="relative overflow-hidden bg-gold-500 py-20 sm:py-24" aria-labelledby="final-title">
      <div className="absolute inset-0 opacity-60 [background-image:linear-gradient(to_right,rgb(20_20_20/0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgb(20_20_20/0.06)_1px,transparent_1px)] [background-size:56px_32px]" aria-hidden />
      <div className="container-x relative text-center">
        <h2 id="final-title" className="mx-auto max-w-3xl text-[36px] font-bold leading-[1.05] tracking-[-0.03em] text-ink-950 sm:text-[56px]" data-reveal>
          Pehle apply karo, <span className="accent">phir decide karo.</span>
        </h2>
        <p className="mx-auto mt-5 max-w-xl text-lg text-ink-900/80" data-reveal>
          Stop collecting certificates. Turn what you already know into a finance career.
        </p>
        <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row" data-reveal>
          <ApplyLink location="final_cta" className={`${ctaPrimary} w-full sm:w-auto`}>
            Start my free application {arrow}
          </ApplyLink>
          <EnquiryButton formTitle={COUNSELLING_TITLE} location="final_cta" className="inline-flex h-13 items-center gap-2 rounded-full px-6 font-semibold text-ink-950 underline decoration-ink-950/30 underline-offset-4 hover:decoration-ink-950">
            Talk to us first
          </EnquiryButton>
        </div>
      </div>
    </section>
  );
}
