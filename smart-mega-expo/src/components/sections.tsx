import Link from "next/link";
import { ArrowRight, CalendarDays, Clock, GraduationCap, MapPin, MessageCircle, Phone, Ticket, Users } from "lucide-react";
import type { EventEdition } from "@/lib/types";
import { cities, eventPath, eventStatusLabel, events, formatInr, getEventsForCity } from "@/data/events";
import { boards, carnivalHighlights, exhibitorBenefits, faqs as allFaqs, footfallPlan, parentBenefits, schoolCategories, sponsorAudiences, type Faq } from "@/data/content";
import { site, whatsappLink } from "@/data/site";
import { ButtonLink, CheckList, ConceptNote, Eyebrow, Photo, SectionHeading } from "./ui";
import { Reveal } from "./Reveal";
import { Countdown } from "./Countdown";
import { HeroSlides } from "./HeroSlides";
import { SchoolDirectory } from "./SchoolDirectory";
import { ScheduleTabs } from "./ScheduleTabs";
import { PassportVisual, StallIllustration } from "./illustrations";
import { TrackedLink } from "./TrackedLink";

/* ───────────────────────── Hero ───────────────────────── */

export function StatsBand({ stats, note }: { stats: { value: string; label: string }[]; note: string }) {
  return (
    <section aria-label="Key facts" className="relative z-10 -mt-14">
      <div className="container-site">
        <dl className="on-dark grid grid-cols-2 overflow-hidden rounded-[var(--radius-lg)] text-center text-white shadow-[var(--shadow-lg)] md:grid-cols-4" style={{ background: "var(--grad-stats)" }}>
          {stats.map((s, i) => (
            <div key={s.label} className={`flex flex-col-reverse px-3 py-6 md:py-7 ${i % 2 ? "border-l border-white/20" : ""} ${i > 1 ? "border-t border-white/20 md:border-t-0" : ""} ${i === 2 ? "md:border-l" : ""}`}>
              <dt className="mt-1 font-[family-name:var(--font-head)] text-[0.82rem] font-semibold uppercase tracking-[0.14em] text-white/90">{s.label}</dt>
              <dd className="font-[family-name:var(--font-head)] whitespace-nowrap text-[clamp(1.45rem,1rem+2.2vw,2.75rem)] font-bold leading-none">{s.value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-3 text-center text-sm text-ink-2">{note}</p>
      </div>
    </section>
  );
}

function EventFacts({ ev, light }: { ev: EventEdition; light?: boolean }) {
  const row = `flex items-start gap-3 ${light ? "text-white" : "text-ink"}`;
  const ic = light ? "text-yellow" : "text-royal";
  return (
    <ul className="grid gap-2.5 text-[0.98rem]">
      <li className={row}><CalendarDays size={18} className={`mt-0.5 shrink-0 ${ic}`} aria-hidden /><span><strong>{ev.dateLabel}</strong> · {ev.daysLabel}</span></li>
      <li className={row}><Clock size={18} className={`mt-0.5 shrink-0 ${ic}`} aria-hidden /><span>{ev.timingLabel}</span></li>
      <li className={row}><MapPin size={18} className={`mt-0.5 shrink-0 ${ic}`} aria-hidden /><span>{ev.venue.name}, {ev.venue.address}</span></li>
      <li className={row}><GraduationCap size={18} className={`mt-0.5 shrink-0 ${ic}`} aria-hidden /><span>Admissions {ev.admissionSession} · {ev.classes}</span></li>
      <li className={row}><Ticket size={18} className={`mt-0.5 shrink-0 ${ic}`} aria-hidden /><span>Entry and Kids Carnival: free for visiting families</span></li>
    </ul>
  );
}

export function NationalHero({ ev }: { ev: EventEdition }) {
  return (
    <section className="on-dark relative isolate overflow-hidden bg-navy-deep pb-24 pt-10 text-white md:pb-28 md:pt-16">
      <HeroSlides slides={["hero", "agraHero", "counselling"]} />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-navy-deep/95 via-navy-deep/75 to-navy-deep/30" />
      <div className="container-site grid items-center gap-10 lg:grid-cols-[1.25fr_0.9fr]">
        <div>
          <p className="rise inline-flex items-center gap-2 rounded-full border border-white/35 bg-navy-deep/50 px-4 py-1.5 font-[family-name:var(--font-head)] text-[0.8rem] font-semibold uppercase tracking-[0.16em] sm:text-[0.9rem]">
            <span className="h-2 w-2 rounded-full bg-yellow" aria-hidden />India&rsquo;s School Admission Exhibition Platform
          </p>
          <h1 className="h-display rise rise-1 mt-5 text-balance !text-white">Find the Right School. <span className="accent block">Shape a Brighter Future.</span></h1>
          <p className="rise rise-2 mt-5 max-w-xl text-lg text-white/90">Discover educational opportunities, meet school representatives and make informed admission decisions at Smart Mega School Admission Expo &amp; Kids Carnival.</p>
          <div className="rise rise-3 mt-7 flex flex-wrap gap-3">
            <ButtonLink href="/events" size="lg">Explore Upcoming Exhibitions</ButtonLink>
            <ButtonLink href="/exhibit-with-us" size="lg" variant="glass">Exhibit With Us</ButtonLink>
          </div>
        </div>
        <aside aria-label="Upcoming exhibition" className="rise rise-4 rounded-[var(--radius-lg)] border-t-4 border-yellow bg-white p-6 text-ink shadow-[var(--shadow-lg)]">
          <p className="flex items-center justify-between gap-3">
            <span className="font-[family-name:var(--font-head)] text-sm font-bold uppercase tracking-[0.14em] text-magenta-text">Upcoming Exhibition</span>
            <span className="rounded-full bg-tint px-3 py-1 text-xs font-bold text-navy">{eventStatusLabel[ev.status]}</span>
          </p>
          <h2 className="mt-1 text-[2rem]">Agra Edition 2027</h2>
          <div className="mt-4"><EventFacts ev={ev} /></div>
          <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
            <ButtonLink href={eventPath(ev, "register")} block>Register for Free</ButtonLink>
            <ButtonLink href={eventPath(ev)} variant="outline" block>View Agra Event</ButtonLink>
          </div>
        </aside>
      </div>
      <p className="absolute bottom-16 right-4 hidden text-xs text-white/75 md:block">Concept visuals, not photographs of a past event</p>
    </section>
  );
}

/* ─────────────────── Upcoming exhibition ─────────────────── */

export function UpcomingExhibition({ ev }: { ev: EventEdition }) {
  return (
    <section className="section" id="upcoming">
      <div className="container-site grid items-stretch gap-8 lg:grid-cols-[0.85fr_1.15fr]">
        <Reveal className="relative min-h-[320px] overflow-hidden rounded-[var(--radius-lg)] shadow-[var(--shadow-lg)]">
          <Photo name="cityAgra" sizes="(min-width:1024px) 40vw, 100vw" />
          <div className="on-dark absolute inset-x-0 bottom-0 bg-gradient-to-t from-navy-deep via-navy-deep/70 to-transparent p-6 pt-20 text-white">
            <p className="font-[family-name:var(--font-head)] text-sm font-semibold uppercase tracking-[0.16em] text-yellow">First edition</p>
            <p className="font-[family-name:var(--font-head)] text-4xl font-bold">Agra</p>
            <p className="text-xs text-white/75">Illustrative city visual, not the event venue</p>
          </div>
        </Reveal>
        <Reveal delay={80}>
          <SectionHeading eyebrow="Upcoming Exhibition" title="Agra," accent={ev.dateLabel} />
          <dl className="mt-6 divide-y divide-line border-y border-line text-[0.98rem]">
            {[["Venue", `${ev.venue.name}, ${ev.venue.address}`], ["Timings", `${ev.timingLabel} (${ev.daysLabel})`], ["Academic session", `Admissions ${ev.admissionSession}`], ["Classes covered", ev.classes], ["Family entry", "Free, including the Kids Carnival"]].map(([k, v]) => (
              <div key={k} className="grid grid-cols-[8.5rem_1fr] gap-3 py-3">
                <dt className="font-[family-name:var(--font-head)] text-[0.82rem] font-bold uppercase tracking-[0.12em] text-magenta-text">{k}</dt><dd className="text-ink">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-6"><Countdown startsAt={ev.startsAt} endsAt={ev.endsAt} /></div>
          <div className="mt-6 flex flex-wrap gap-3">
            <ButtonLink href={eventPath(ev, "register")}>Register for Free</ButtonLink>
            <ButtonLink href={eventPath(ev, "book-stall")} variant="outline">Book a Stall</ButtonLink>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ───────────────────────── About ───────────────────────── */

export function AboutBrand({ cta = true }: { cta?: boolean }) {
  return (
    <section className="section bg-geo">
      <div className="container-site grid items-center gap-12 lg:grid-cols-[0.9fr_1.1fr]">
        <Reveal className="relative mx-auto w-full max-w-md pb-10 pr-10 lg:mx-0">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[var(--radius-card)] shadow-[var(--shadow-lg)]"><Photo name="counselling" sizes="(min-width:1024px) 34vw, 90vw" /></div>
          <div className="absolute bottom-0 right-0 aspect-[4/3] w-[48%] overflow-hidden rounded-[var(--radius-card)] border-4 border-white shadow-[var(--shadow-lg)]"><Photo name="exhibitorStall" sizes="240px" /></div>
        </Reveal>
        <Reveal delay={80}>
          <SectionHeading eyebrow="Connecting Education & Opportunities" title="Bringing Schools, Parents and" accent="Opportunities Together" />
          <p className="mt-4 text-ink-2">Choosing a school means comparing many options with limited time. Smart Mega School Admission Expo brings educational institutions and families into one convenient place, so parents can ask questions in person and schools can meet the families they hope to serve.</p>
          <div className="mt-7 grid gap-5 sm:grid-cols-3">
            {[["Discover", "Schools of different types under one roof", "border-yellow-deep"], ["Ask", "Admission counselling, face to face", "border-royal"], ["Decide", "Informed choices, made together", "border-navy"]].map(([t, d, b]) => (
              <div key={t} className={`border-t-[3px] pt-3 ${b}`}><h3 className="text-2xl">{t}</h3><p className="mt-1 text-sm text-ink-2">{d}</p></div>
            ))}
          </div>
          <div className="mt-7 rounded-[var(--radius-card)] border-l-4 border-royal bg-white p-5 shadow-[var(--shadow-card)]">
            <p className="text-sm text-ink-2">Organised by <strong className="text-navy">{site.organiser}</strong></p>
            <p className="mt-1 text-[0.95rem]">The first edition takes place in Agra in January 2027. More cities are planned and will be announced as each edition is confirmed.</p>
          </div>
          {cta && <div className="mt-6"><ButtonLink href="/about-us" variant="navy">About the Platform</ButtonLink></div>}
        </Reveal>
      </div>
    </section>
  );
}

/* ───────────────────────── Cities ───────────────────────── */

export function CitiesGrid({ heading = true }: { heading?: boolean }) {
  return (
    <section className="section section-tint" id="cities">
      <div className="container-site">
        {heading && <SectionHeading center eyebrow="Our Exhibitions" title="Connecting Education" accent="Across Cities" lead="Agra is the first edition. The cities below are planned next; dates and venues are published only once they are confirmed." />}
        <ul className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-5 md:gap-5">
          {cities.map((c, i) => {
            const ev = getEventsForCity(c.slug)[0];
            return (
              <Reveal as="li" key={c.slug} delay={i * 50} className={i === 0 ? "col-span-2 row-span-2" : ""}>
                <Link href={ev ? eventPath(ev) : `/events/${c.slug}`} className={`group on-dark relative block h-full overflow-hidden rounded-[var(--radius-lg)] shadow-[var(--shadow-card)] ${i === 0 ? "min-h-[420px]" : "aspect-[3/4]"}`}>
                  <Photo name={c.image} sizes={i === 0 ? "(min-width:768px) 40vw, 100vw" : "(min-width:768px) 20vw, 50vw"} className="transition-transform duration-[600ms] group-hover:scale-105" />
                  <span className="absolute inset-0 bg-gradient-to-t from-navy-deep via-navy-deep/25 to-transparent" />
                  <span className={`absolute left-3 top-3 rounded-full px-3 py-1 text-[0.7rem] font-bold uppercase tracking-wider ${ev ? "bg-yellow text-navy-deep" : "bg-white/90 text-navy"}`}>{c.statusLabel}</span>
                  <span className="absolute inset-x-0 bottom-0 p-4 text-white md:p-5">
                    <span className={`block font-[family-name:var(--font-head)] font-bold leading-none ${i === 0 ? "text-5xl" : "text-[1.7rem]"}`}>{c.name}</span>
                    <span className="mt-1 block text-sm text-white/85">{ev ? `${ev.dateLabel} · ${ev.venue.name}` : c.phase === 2 ? "Dates to be announced" : "Future edition"}</span>
                    <span className="mt-2 inline-flex items-center gap-1 text-sm font-bold text-yellow">{ev ? "View event" : "Express interest"} <ArrowRight size={15} aria-hidden className="transition-transform group-hover:translate-x-1" /></span>
                  </span>
                </Link>
              </Reveal>
            );
          })}
          <Reveal as="li" delay={300}>
            <Link href="/contact-us" className="flex h-full min-h-[150px] flex-col justify-end rounded-[var(--radius-lg)] border-2 border-dashed border-royal/40 bg-white p-4 transition-colors hover:border-royal md:p-5">
              <MapPin size={26} className="text-magenta" aria-hidden />
              <span className="mt-2 block font-[family-name:var(--font-head)] text-[1.5rem] font-bold leading-tight text-navy">Your city next?</span>
              <span className="mt-1 block text-sm text-ink-2">Tell us where you would like to see the exhibition.</span>
              <span className="mt-2 inline-flex items-center gap-1 text-sm font-bold text-royal">Contact us <ArrowRight size={15} aria-hidden /></span>
            </Link>
          </Reveal>
        </ul>
        <ConceptNote className="mt-4 text-center">City visuals are illustrative and do not show event venues. Planned cities have no confirmed dates.</ConceptNote>
      </div>
    </section>
  );
}

/* ─────────────────── Three audience journeys ─────────────────── */

export function Audiences({ ev }: { ev: EventEdition }) {
  const items = [
    { k: "For Parents", t: "Discover schools, explore admissions and register for free.", cta: "Register for Free", href: eventPath(ev, "register"), more: "/for-parents", img: "daySchool" as const, tone: "from-navy-deep via-navy-deep/60" },
    { k: "For Schools", t: "Showcase your institution and connect with prospective parents.", cta: "Exhibit With Us", href: "/exhibit-with-us", more: "/exhibit-with-us", img: "exhibitorStall" as const, tone: "from-royal via-royal/60" },
    { k: "For Sponsors", t: "Build meaningful connections with families and education professionals.", cta: "Become a Partner", href: "/sponsorship", more: "/sponsorship", img: "sponsorship" as const, tone: "from-[#7a0b40] via-[#7a0b40]/55" },
  ];
  return (
    <section className="section">
      <div className="container-site">
        <SectionHeading center eyebrow="Who It Is For" title="One Platform." accent="Opportunities for Everyone." />
        <div className="mt-10 grid gap-5 lg:grid-cols-3">
          {items.map((it, i) => (
            <Reveal key={it.k} delay={i * 80} className={`on-dark group relative flex min-h-[380px] flex-col justify-end overflow-hidden rounded-[var(--radius-lg)] p-6 text-white shadow-[var(--shadow-lg)] ${i === 1 ? "lg:-mt-4 lg:mb-4" : ""}`}>
              <Photo name={it.img} sizes="(min-width:1024px) 33vw, 100vw" className="-z-10 transition-transform duration-[600ms] group-hover:scale-105" />
              <div className={`absolute inset-0 -z-10 bg-gradient-to-t ${it.tone} to-transparent`} />
              <span className="font-[family-name:var(--font-head)] text-6xl font-bold text-white/25" aria-hidden>0{i + 1}</span>
              <h3 className="text-4xl !text-white">{it.k}</h3>
              <p className="mt-2 text-white/90">{it.t}</p>
              <div className="mt-5"><ButtonLink href={it.href}>{it.cta}</ButtonLink></div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─────────────────── Why parents should visit ─────────────────── */

export function WhyParents({ ev }: { ev: EventEdition }) {
  return (
    <section className="section section-tint">
      <div className="container-site">
        <SectionHeading center eyebrow="Why Parents Visit" title="Everything You Need to Make" accent="the Right School Choice" />
        <div className="mt-10 grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
          <Reveal className="relative min-h-[320px] overflow-hidden rounded-[var(--radius-card)] shadow-[var(--shadow-lg)]"><Photo name="agraHero" sizes="(min-width:1024px) 40vw, 100vw" /></Reveal>
          <Reveal delay={80} className="card border-dashed p-5 md:p-7">
            <ol className="grid gap-x-8 sm:grid-cols-2">
              {parentBenefits.map((b, i) => (
                <li key={b.title} className="flex gap-4 border-b border-line py-4">
                  <span className="font-[family-name:var(--font-head)] text-[1.7rem] font-bold leading-none text-royal" aria-hidden>0{i + 1}</span>
                  <div><h3 className="text-[1.3rem] leading-tight">{b.title}</h3><p className="mt-1 text-sm text-ink-2">{b.text}</p></div>
                </li>
              ))}
            </ol>
            <div className="mt-5 flex flex-wrap items-center gap-4">
              <ButtonLink href={eventPath(ev, "register")}>Register for Free</ButtonLink>
              <p className="text-sm text-ink-2">Visiting helps you compare schools. Admission decisions rest with each school.</p>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────── School categories ─────────────────── */

export function SchoolCategories() {
  return (
    <section className="section" id="categories">
      <div className="container-site">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHeading eyebrow="School Categories" title="Explore Every Kind" accent="of School" />
          <ConceptNote className="max-w-xs">Concept visuals of each category, not specific participating schools.</ConceptNote>
        </div>
        <ul className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {schoolCategories.map((c, i) => (
            <Reveal as="li" key={c.slug} delay={i * 60} className={i % 2 ? "lg:mt-8" : ""}>
              <Link href={`/participating-schools?type=${c.slug}`} className="card group block h-full overflow-hidden">
                <div className="relative aspect-[4/3] overflow-hidden"><Photo name={c.image} sizes="(min-width:1024px) 25vw, (min-width:640px) 50vw, 100vw" className="transition-transform duration-[600ms] group-hover:scale-105" /></div>
                <div className="p-5">
                  <h3 className="text-[1.45rem] uppercase tracking-wide">{c.title}</h3>
                  <p className="mt-1.5 text-sm text-ink-2">{c.text}</p>
                  <span className="mt-3 inline-flex items-center gap-1 text-sm font-bold text-royal">Explore <ArrowRight size={15} aria-hidden className="transition-transform group-hover:translate-x-1" /></span>
                </div>
              </Link>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ─────────────────── Education boards ─────────────────── */

export function Boards() {
  return (
    <section className="on-dark section relative overflow-hidden text-white" style={{ background: "var(--grad-footer)" }} id="boards">
      <div className="container-site grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
        <div>
          <SectionHeading light eyebrow="A Short Guide" title="Explore" accent="Education Boards" lead="Schools in India follow different boards. Knowing how they differ helps you ask better questions at each stall." />
          <p className="mt-5 rounded-md border border-white/25 bg-white/10 p-4 text-sm text-white/90">This is general information. It does not mean every board listed will be represented at a particular edition; the participating schools list shows each school&rsquo;s board once announced.</p>
        </div>
        <ol>
          {boards.map((b, i) => (
            <Reveal as="li" key={b.code} delay={i * 50} className="grid grid-cols-[3rem_1fr] gap-4 border-b border-white/20 py-4 first:pt-0">
              <span className="grid h-9 w-9 place-items-center rounded-full border border-white/60 font-[family-name:var(--font-head)] text-sm font-bold" aria-hidden>0{i + 1}</span>
              <div><h3 className="text-2xl !text-white">{b.code} <span className="text-base font-semibold text-yellow">· {b.name}</span></h3><p className="mt-1 text-[0.95rem] text-white/85">{b.text}</p></div>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ─────────────────── Participating schools ─────────────────── */

export function ParticipatingSchools({ scope }: { scope?: EventEdition }) {
  const list = scope ? [scope] : events;
  const editions = list.map((e) => ({ id: e.id, label: `${cities.find((c) => c.slug === e.citySlug)?.name} ${e.edition}`, city: cities.find((c) => c.slug === e.citySlug)?.name ?? "" }));
  return (
    <section className="section section-tint" id="schools">
      <div className="container-site">
        <SectionHeading center eyebrow="Participating Schools" title="Meet the Institutions" accent="Shaping Tomorrow" />
        <div className="mt-9"><SchoolDirectory schools={list.flatMap((e) => e.schools)} editions={editions} exhibitHref={scope ? eventPath(scope, "exhibit") : "/exhibit-with-us"} /></div>
      </div>
    </section>
  );
}

/* ─────────────────── Kids Carnival ─────────────────── */

export function KidsCarnival({ ev, more = true }: { ev: EventEdition; more?: boolean }) {
  return (
    <section className="grid lg:grid-cols-2" id="carnival">
      <div className="on-dark relative isolate flex items-center overflow-hidden bg-navy-deep px-[var(--gutter)] py-14 text-white lg:justify-end lg:py-20">
        <Photo name="familyFun" sizes="(min-width:1024px) 50vw, 100vw" className="-z-10 opacity-25" />
        <div className="w-full max-w-[560px] lg:pr-10">
          <Eyebrow light>Where Learning Meets Fun</Eyebrow>
          <h2 className="h-section mt-3 !text-white">An Exciting Weekend <span className="accent block">for the Entire Family</span></h2>
          <p className="mt-4 text-white/90">While you speak with schools, children have a carnival of their own: games, activities, a talent show and a drawing competition.</p>
          <p className="mt-5 inline-flex items-center gap-2 rounded-md bg-yellow px-4 py-2 font-[family-name:var(--font-head)] text-lg font-bold text-navy-deep"><Ticket size={18} aria-hidden /> Free entry for visiting families · Agra, {ev.timingLabel}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <ButtonLink href={eventPath(ev, "register")}>Register for Free</ButtonLink>
            {more && <ButtonLink href="/kids-carnival" variant="glass">About the Carnival</ButtonLink>}
          </div>
        </div>
      </div>
      <ul className="grid grid-cols-2">
        {carnivalHighlights.map((h) => (
          <li key={h.title} className="on-dark group relative aspect-square overflow-hidden lg:aspect-auto lg:min-h-[250px]">
            <Photo name={h.image} sizes="(min-width:1024px) 25vw, 50vw" className="transition-transform duration-[600ms] group-hover:scale-105" />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-navy-deep/95 to-transparent p-4 pt-12 text-white">
              <h3 className="text-xl !text-white sm:text-2xl">{h.title}</h3><p className="text-xs text-white/85 sm:text-sm">{h.text}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ─────────────────── School Passport ─────────────────── */

export function Passport({ more = true }: { more?: boolean }) {
  const steps = ["Receive your School Passport at registration.", "Visit school stalls and collect stamps.", "Collect five stamps to enter the grand lucky draw."];
  return (
    <section className="section bg-geo" id="passport">
      <div className="container-site grid items-center gap-10 lg:grid-cols-2">
        <Reveal className="mx-auto w-full max-w-lg"><PassportVisual /></Reveal>
        <Reveal delay={80}>
          <SectionHeading eyebrow="School Passport" title="Explore. Collect Stamps." accent="Enter the Lucky Draw." />
          <ol className="mt-7 space-y-4">
            {steps.map((s, i) => (
              <li key={s} className="flex items-start gap-4">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-navy font-[family-name:var(--font-head)] text-xl font-bold text-yellow">{i + 1}</span>
                <p className="pt-2 text-[1.05rem] font-semibold text-navy">{s}</p>
              </li>
            ))}
          </ol>
          <p className="mt-5 text-sm text-ink-2">The draw takes place on Day 2. Entering the draw does not guarantee a prize.</p>
          {more && <div className="mt-6"><ButtonLink href="/school-passport" variant="navy">How the Passport Works</ButtonLink></div>}
        </Reveal>
      </div>
    </section>
  );
}

/* ─────────────────── Stall packages ─────────────────── */

export function StallPackages({ ev }: { ev: EventEdition }) {
  return (
    <div id="packages" className="scroll-mt-24">
      <div className="grid gap-6 lg:grid-cols-2">
        {ev.stallPackages.map((p) => (
          <Reveal key={p.id} className="card overflow-hidden border-t-4 border-t-yellow">
            <div className="grid sm:grid-cols-[1fr_1.1fr]">
              <div className="bg-tint p-4"><StallIllustration type={p.id} /></div>
              <div className="p-6">
                <p className="font-[family-name:var(--font-head)] text-sm font-bold uppercase tracking-[0.14em] text-magenta-text">{p.openSides}</p>
                <h3 className="text-3xl">{p.name}</h3>
                <p className="mt-2 font-[family-name:var(--font-head)] text-5xl font-bold leading-none text-royal">{formatInr(p.priceInr)}</p>
                <p className="text-sm font-semibold text-ink-2">{p.gstNote}</p>
                <dl className="mt-4 space-y-1.5 text-sm">
                  <div className="flex justify-between gap-3 border-b border-line pb-1.5"><dt className="text-ink-2">Size</dt><dd className="font-semibold">{p.size} · {p.height} high</dd></div>
                  <div className="flex justify-between gap-3 border-b border-line pb-1.5"><dt className="text-ink-2">Booking amount</dt><dd className="font-semibold">{formatInr(p.bookingAmountInr)}</dd></div>
                  <div className="flex justify-between gap-3"><dt className="text-ink-2">Balance by {ev.balanceDeadlineLabel}</dt><dd className="font-semibold">{formatInr(p.balanceInr)}</dd></div>
                </dl>
                <ButtonLink href={`${eventPath(ev, "book-stall")}?package=${p.id}`} block className="mt-5">Enquire for a {p.name}</ButtonLink>
              </div>
            </div>
          </Reveal>
        ))}
      </div>
      <p className="mt-3 text-center text-xs text-ink-2">Diagrams show the stall structure, one table and two chairs. Fascia and backdrop branding are chargeable extras and are not shown.</p>
    </div>
  );
}

export function StallInclusions({ ev }: { ev: EventEdition }) {
  return (
    <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
      <div className="card p-6 md:p-8">
        <h3 className="font-[family-name:var(--font-head)] text-sm font-bold uppercase tracking-[0.16em] text-ink-2">Every stall includes</h3>
        <div className="mt-4"><CheckList items={ev.stallInclusions} /></div>
      </div>
      <div className="card border-dashed bg-tint-2 p-6 md:p-8">
        <h3 className="font-[family-name:var(--font-head)] text-sm font-bold uppercase tracking-[0.16em] text-ink-2">Chargeable extras</h3>
        <ul className="mt-4 space-y-2.5">{ev.chargeableExtras.map((x) => <li key={x} className="flex items-start gap-3 text-[0.95rem]"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-magenta" aria-hidden />{x}</li>)}</ul>
        <p className="mt-4 text-sm text-ink-2">Ask the organiser for a quote for any extras when you enquire.</p>
      </div>
    </div>
  );
}

/* ─────────────────── For schools (home summary) ─────────────────── */

export function ForSchools({ ev }: { ev: EventEdition }) {
  return (
    <section className="section" id="for-schools">
      <div className="container-site">
        <SectionHeading eyebrow="Exhibition for Schools" title="Connect With Parents. Showcase Your School." accent="Grow Your Admission Opportunities." />
        <div className="mt-9 grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
          <ul className="grid gap-x-8 sm:grid-cols-2">
            {exhibitorBenefits.map((b, i) => (
              <Reveal as="li" key={b.title} delay={i * 40} className="flex gap-4 border-b border-line py-4">
                <span className="font-[family-name:var(--font-head)] text-[1.7rem] font-bold leading-none text-royal" aria-hidden>0{i + 1}</span>
                <div><h3 className="text-[1.3rem] leading-tight">{b.title}</h3><p className="mt-1 text-sm text-ink-2">{b.text}</p></div>
              </Reveal>
            ))}
          </ul>
          <Reveal delay={100} className="card self-start border-t-4 border-t-yellow p-6 md:p-7">
            <p className="font-[family-name:var(--font-head)] text-sm font-bold uppercase tracking-[0.14em] text-magenta-text">Agra 2027 · Stall packages</p>
            {ev.stallPackages.map((p) => (
              <div key={p.id} className="mt-3 flex items-baseline justify-between gap-3 border-b border-line pb-3">
                <div><p className="font-[family-name:var(--font-head)] text-2xl font-bold text-navy">{p.name}</p><p className="text-sm text-ink-2">{p.size} · {p.openSides.toLowerCase()}</p></div>
                <p className="text-right font-[family-name:var(--font-head)] text-3xl font-bold text-royal">{formatInr(p.priceInr)}<span className="block text-xs font-semibold text-ink-2">incl. 18% GST</span></p>
              </div>
            ))}
            <p className="mt-3 text-sm text-ink-2">Reserve with {formatInr(20000)}. {ev.totalStalls} stalls in total. Balance due by {ev.balanceDeadlineLabel}.</p>
            <div className="mt-5 grid gap-2.5">
              <ButtonLink href="/exhibit-with-us" block>Explore Exhibitor Opportunities</ButtonLink>
              <ButtonLink href={eventPath(ev, "floor-plan")} variant="outline" block>View Floor Plan</ButtonLink>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────── Awards & networking ─────────────────── */

export function Awards({ more = true }: { more?: boolean }) {
  return (
    <section className="on-dark relative isolate overflow-hidden bg-navy-deep text-white" id="awards">
      <div className="container-site grid items-center gap-8 py-14 md:grid-cols-[0.7fr_1.3fr] md:py-20">
        <Reveal className="relative mx-auto aspect-[3/4] w-full max-w-[300px] overflow-hidden rounded-[var(--radius-lg)] shadow-[0_30px_60px_-20px_rgba(0,0,0,.7)]"><Photo name="awards" sizes="300px" /></Reveal>
        <Reveal delay={80}>
          <SectionHeading light eyebrow="School Excellence Awards" title="Celebrating Excellence" accent="in Education" lead="The School Excellence Awards recognise educational institutions and are presented on Day 2 of the Agra edition. Participating schools can be nominated." />
          <p className="mt-4 max-w-2xl text-sm text-white/75">Award categories and the selection process will be published by the organiser. A nomination does not guarantee an award.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <ButtonLink href="/exhibit-with-us">Participate as a School</ButtonLink>
            {more && <ButtonLink href="/school-excellence-awards" variant="glass">About the Awards</ButtonLink>}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export function Networking() {
  return (
    <section className="section">
      <div className="container-site grid items-center gap-10 lg:grid-cols-2">
        <Reveal>
          <SectionHeading eyebrow="Principals' Networking" title="Meaningful Conversations." accent="Stronger Education Networks." />
          <p className="mt-4 text-ink-2">The Principals&rsquo; Networking Lunch on Day 1 brings together school owners, principals and institutional leaders. Every exhibiting school receives an invitation.</p>
          <div className="mt-5"><CheckList columns={1} items={["Meet school owners and principals from participating institutions", "Exchange ideas with institutional leaders over lunch", "Included with every stall booking"]} /></div>
          <div className="mt-6"><ButtonLink href="/exhibit-with-us" variant="navy">Exhibit With Us</ButtonLink></div>
        </Reveal>
        <Reveal delay={80} className="relative aspect-[16/10] overflow-hidden rounded-[var(--radius-lg)] shadow-[var(--shadow-lg)]"><Photo name="networking" /></Reveal>
      </div>
    </section>
  );
}

/* ─────────────────── Sponsors ─────────────────── */

export function Sponsors({ cta = true }: { cta?: boolean }) {
  return (
    <section className="grid lg:grid-cols-2" id="sponsors">
      <div className="on-dark relative isolate flex items-center overflow-hidden px-[var(--gutter)] py-14 text-white lg:justify-end lg:py-20" style={{ background: "var(--grad-footer)" }}>
        <Photo name="sponsorship" sizes="(min-width:1024px) 50vw, 100vw" className="-z-10 opacity-20" />
        <div className="w-full max-w-[560px] lg:pr-10">
          <Eyebrow light>Sponsors &amp; Partners</Eyebrow>
          <h2 className="h-section mt-3 !text-white">Connect Your Brand <span className="accent block">With the Education Community</span></h2>
          <p className="mt-4 text-white/90">Meet families making schooling decisions and the school leaders who serve them, in one room, over two days.</p>
          {cta && <div className="mt-6 flex flex-wrap gap-3"><ButtonLink href="/sponsorship">Become a Sponsorship Partner</ButtonLink></div>}
          <p className="mt-4 text-xs text-white/70">Sponsorship options are shared on request.</p>
        </div>
      </div>
      <div className="on-dark bg-royal px-[var(--gutter)] py-12 text-white lg:py-20">
        <ol className="grid max-w-[560px] gap-x-8 sm:grid-cols-2 lg:pl-10">
          {sponsorAudiences.map((s, i) => (
            <li key={s} className="flex items-center gap-3 border-b border-white/30 py-3 font-semibold">
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-white/70 text-[0.7rem] font-bold" aria-hidden>{String(i + 1).padStart(2, "0")}</span>{s}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ─────────────────── Programme ─────────────────── */

export function Programme({ ev, heading = true }: { ev: EventEdition; heading?: boolean }) {
  return (
    <section className="section section-tint" id="schedule">
      <div className="container-site">
        {heading && <SectionHeading center eyebrow="Event Programme" title="Two Days," accent="One Full Programme" />}
        <div className="mx-auto mt-9 max-w-4xl">
          <ScheduleTabs days={ev.schedule} />
          <p className="mt-4 text-center text-sm text-ink-2">Kids Carnival: {ev.timingLabel}. Indicative programme; session timings will be announced by the organiser.</p>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────── Gallery preview ─────────────────── */

export function ExperiencePreview() {
  return (
    <section className="section" id="experience">
      <div className="container-site">
        <SectionHeading center eyebrow="The Exhibition Experience" title="What a Visit" accent="Will Feel Like" lead="The first edition is still ahead of us, so there are no event photographs yet. These are concept visuals created to show the experience we are building." />
        <div className="mt-9 grid gap-4 md:grid-cols-[2fr_1fr]">
          <Reveal className="relative aspect-[16/10] overflow-hidden rounded-[var(--radius-card)] shadow-[var(--shadow-card)]"><Photo name="hero" sizes="(min-width:768px) 66vw, 100vw" /></Reveal>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-1">
            <Reveal delay={60} className="relative aspect-[4/3] overflow-hidden rounded-[var(--radius-card)] shadow-[var(--shadow-card)] md:aspect-auto"><Photo name="carnivalGames" sizes="(min-width:768px) 33vw, 50vw" /></Reveal>
            <Reveal delay={120} className="relative aspect-[4/3] overflow-hidden rounded-[var(--radius-card)] shadow-[var(--shadow-card)] md:aspect-auto"><Photo name="networking" sizes="(min-width:768px) 33vw, 50vw" /></Reveal>
          </div>
        </div>
        <div className="mt-6 text-center"><ButtonLink href="/gallery" variant="outline">Open the Concept Gallery</ButtonLink></div>
      </div>
    </section>
  );
}

/* ─────────────────── FAQ ─────────────────── */

export function FaqList({ items }: { items: Faq[] }) {
  return (
    <div className="grid gap-3 md:grid-cols-2 md:items-start">
      {items.map((f) => (
        <details key={f.q} className="card group px-4 shadow-none open:shadow-[var(--shadow-card)]">
          <summary className="flex min-h-[52px] items-center justify-between gap-4 py-3 font-[family-name:var(--font-head)] text-[1.15rem] font-bold text-navy">
            {f.q}<span className="faq-plus text-2xl font-normal leading-none text-magenta transition-transform" aria-hidden>+</span>
          </summary>
          <p className="border-t border-line pb-4 pt-3 text-[0.95rem] text-ink-2">{f.a}</p>
        </details>
      ))}
    </div>
  );
}

export function FaqSection({ groups, limit, title = "Questions,", accent = "Answered" }: { groups?: Faq["group"][]; limit?: number; title?: string; accent?: string }) {
  const items = allFaqs.filter((f) => !groups || groups.includes(f.group)).slice(0, limit);
  return (
    <section className="section bg-geo" id="faqs">
      <div className="container-site">
        <SectionHeading center eyebrow="FAQ" title={title} accent={accent} />
        <div className="mx-auto mt-9 max-w-5xl"><FaqList items={items} /></div>
        {limit && <div className="mt-6 text-center"><ButtonLink href="/faqs" variant="outline">All FAQs</ButtonLink></div>}
      </div>
    </section>
  );
}

/* ─────────────────── Final CTA ─────────────────── */

export function FinalCta({ ev }: { ev: EventEdition }) {
  const paths = [
    { icon: Ticket, t: "Register for an Exhibition", d: "Free entry for families.", href: eventPath(ev, "register"), cta: "Register for Free" },
    { icon: Users, t: "Book Your School Stall", d: `From ${formatInr(40000)} incl. GST.`, href: eventPath(ev, "book-stall"), cta: "Book a Stall" },
    { icon: GraduationCap, t: "Become a Partner", d: "Sponsorship on request.", href: "/sponsorship", cta: "Partner With Us" },
  ];
  return (
    <section className="on-dark relative isolate overflow-hidden py-16 text-white md:py-20" style={{ background: "var(--grad-stats)" }}>
      <div className="container-site">
        <h2 className="h-section mx-auto max-w-3xl text-center !text-white">Your Next Educational Opportunity <span className="accent">Starts Here.</span></h2>
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {paths.map((p) => (
            <div key={p.t} className="rounded-[var(--radius-lg)] border border-white/25 bg-white/10 p-6 backdrop-blur-sm">
              <p.icon size={28} className="text-yellow" aria-hidden />
              <h3 className="mt-3 text-2xl !text-white">{p.t}</h3>
              <p className="mt-1 text-white/85">{p.d}</p>
              <ButtonLink href={p.href} className="mt-5" block>{p.cta}</ButtonLink>
            </div>
          ))}
        </div>
        <p className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-center font-semibold">
          <TrackedLink href={`tel:${site.contact.phoneE164}`} event="phone_clicked" placement="final_cta" className="inline-flex items-center gap-2 hover:underline"><Phone size={17} aria-hidden /> {site.contact.phoneDisplay} · {site.contact.person}</TrackedLink>
          <TrackedLink href={whatsappLink("Hello, I would like to know more about the Smart Mega School Admission Expo.")} event="whatsapp_clicked" placement="final_cta" className="inline-flex items-center gap-2 hover:underline"><MessageCircle size={17} aria-hidden /> Chat on WhatsApp</TrackedLink>
        </p>
      </div>
    </section>
  );
}

export function FootfallPlan() {
  return (
    <div className="grid gap-8 lg:grid-cols-2 lg:items-center">
      <div>
        <SectionHeading eyebrow="Parent Footfall Strategy" title="How We Plan to" accent="Bring Parents In" />
        <p className="mt-4 text-ink-2">The organiser&rsquo;s marketing plan for the Agra edition combines online registration campaigns with on-ground visibility across the city. The target is 2,000+ family registrations.</p>
        <p className="mt-3 rounded-md border-l-4 border-yellow-deep bg-yellow/15 p-3 text-sm">These are planned activities and a registration target, not completed campaigns or guaranteed footfall.</p>
      </div>
      <ol className="card grid gap-x-8 p-5 sm:grid-cols-2 md:p-7">
        {footfallPlan.map((s, i) => (
          <li key={s} className="flex items-center gap-3 border-b border-line py-3 font-semibold text-navy">
            <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-tint text-[0.7rem] font-bold text-royal" aria-hidden>{String(i + 1).padStart(2, "0")}</span>{s}
          </li>
        ))}
      </ol>
    </div>
  );
}
