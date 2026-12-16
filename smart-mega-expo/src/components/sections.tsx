import Link from "next/link";
import {
  ArrowRight, Award, CalendarDays, Check, Clock, Database, Gift, GraduationCap, Handshake, LayoutGrid, MapPin, Megaphone,
  MessageCircle, MessagesSquare, PenLine, Phone, School, Ticket, Trophy, Users,
} from "lucide-react";
import type { EventEdition } from "@/lib/types";
import { cities, eventPath, events, basePlusGst, formatInr, getEventsForCity } from "@/data/events";
import { boards, carnivalHighlights, exhibitorBenefits, faqs as allFaqs, footfallPlan, parentBenefits, schoolCategories, sponsorAudiences, type Faq } from "@/data/content";
import { site, whatsappLink } from "@/data/site";
import { ButtonLink, CheckList, ConceptNote, Eyebrow, Photo, SectionHeading } from "./ui";
import { Reveal } from "./Reveal";
import { Countdown } from "./Countdown";
import { HeroSlides } from "./HeroSlides";
import { SchoolDirectory } from "./SchoolDirectory";
import { StallIllustration } from "./illustrations";
import { TrackedLink } from "./TrackedLink";
import { ParentRegistrationForm } from "./forms/ParentRegistrationForm";

const eventDays = (ev: EventEdition) => ev.schedule.map((d) => `${d.label} – ${d.dateLabel.split(",")[0]}`);
const head = "font-[family-name:var(--font-head)]";

/* ───────────────────────── Hero + stats ───────────────────────── */

export function NationalHero({ ev }: { ev: EventEdition }) {
  return (
    <section className="hero">
      <HeroSlides slides={["heroHall", "heroConsult", "heroCarnival"]} />
      <div className="hero-shade" />
      <div className="container-site hero-inner">
        <div className="max-w-[680px]">
          <p className="hero-eyebrow"><i><GraduationCap size={15} aria-hidden /></i>Smart Mega School Admission Expo &amp; Kids Carnival {ev.year}</p>
          <h1>Find the Right School. <span>Shape a Brighter Future.</span></h1>
          <p className="mt-3 max-w-[34rem] text-[clamp(1rem,0.95rem+0.3vw,1.15rem)] md:text-white/95 md:[text-shadow:0_1px_12px_rgba(0,0,0,.5)] max-md:text-ink-2">Meet leading educational institutions, explore admission opportunities and enjoy a fun-filled Kids Carnival — all under one roof.</p>
          <p className={`${head} mt-4 text-[clamp(1.15rem,1rem+0.6vw,1.55rem)] font-bold tracking-[0.02em] md:[text-shadow:0_1px_12px_rgba(0,0,0,.55)]`}>
            {ev.dateLabel}<i aria-hidden className="mx-2 not-italic text-peach max-md:text-gold">|</i>Holiday Inn, MG Road, Agra
          </p>
          <p className="hero-chip mt-4"><b>Free Entry</b><span>for families</span><em>10 AM – 6 PM · {ev.classes}</em></p>
          <div className="mt-6 flex flex-wrap gap-3 max-md:grid max-md:grid-cols-2 max-md:gap-2.5">
            <ButtonLink href="#hero-form" size="lg" className="max-md:!min-h-[48px] max-md:!px-2 max-md:!text-base">Visitor Registration</ButtonLink>
            <ButtonLink href={eventPath(ev, "book-stall")} size="lg" variant="glass" className="max-md:!min-h-[48px] max-md:!px-2 max-md:!text-base">Book Your School Stall</ButtonLink>
          </div>
        </div>
        <div className="qform scroll-mt-28" id="hero-form">
          <h2 className="qform-title">Visitor Registration</h2>
          <p className="qform-sub">Discover the right educational opportunities for your child.</p>
          <ParentRegistrationForm variant="hero" eventId={ev.id} eventName={ev.name} days={eventDays(ev)} />
        </div>
      </div>
      <p className="hero-credit">Concept visuals created for this exhibition, not photographs of a past event</p>
    </section>
  );
}

export function StatsBand({ stats, note, marks }: { stats: { value: string; label: string }[]; note: string; marks?: boolean }) {
  return (
    <section aria-label="Key facts" className="stats">
      <div className="container-site">
        <dl className="stats-band">
          {stats.map((s) => (
            <div key={s.label} className="stat"><dd><b>{s.value}</b></dd><dt><span>{s.label}</span></dt></div>
          ))}
        </dl>
      </div>
      <div className="container-site">
        <p className="stats-note">{note}</p>
        {marks && (
          <div className="marks">
            <span className="text-[0.75rem] font-semibold uppercase tracking-[0.06em] text-ink-2 max-sm:w-full max-sm:text-center">All under one roof</span>
            <ul className={`${head} flex flex-wrap items-center justify-center text-[1.05rem] font-bold text-indigo max-sm:text-[0.9rem]`}>
              {schoolCategories.map((c, i) => <li key={c.slug} className={i ? "border-l border-[#eadfbf] pl-4 ml-4 max-sm:ml-2.5 max-sm:pl-2.5" : ""}>{c.title}</li>)}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}

/* ─────────────────── Upcoming exhibition (Agra) ─────────────────── */

export function UpcomingExhibition({ ev }: { ev: EventEdition }) {
  const meta = [
    { icon: CalendarDays, k: ev.daysLabel, v: ev.dateLabel },
    { icon: MapPin, k: ev.venue.name, v: "MG Road, near Hari Parwat Crossing" },
    { icon: Clock, k: "Both days", v: "10 AM – 6 PM" },
  ];
  return (
    <section className="relative overflow-hidden py-[clamp(2.25rem,1.6rem+3vw,4.5rem)]" id="upcoming"
      style={{ background: "radial-gradient(60% 80% at 100% 0%, rgba(232,212,156,.28), transparent 60%), radial-gradient(50% 70% at 0% 100%, rgba(143,29,109,.07), transparent 60%), linear-gradient(180deg, #fff 0, var(--color-tint-2) 120px, var(--color-tint-2) calc(100% - 120px), #fff 100%)" }}>
      <div className="container-site grid items-center gap-8 min-[960px]:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] min-[960px]:gap-14">
        <div>
          <Eyebrow>Upcoming Exhibition · Agra Edition</Eyebrow>
          <h2 className="mt-2 text-[clamp(2.1rem,1.5rem+2.8vw,3.6rem)] uppercase leading-[0.98]">School Admission Expo <span className="block text-plum">Agra {ev.edition}</span></h2>
          <p className="lede mt-3 max-w-[34rem]">The first edition brings schools, parents and a free Kids Carnival together for admissions {ev.admissionSession}, from {ev.classes}.</p>
          <ul className="mt-5 grid gap-x-6 gap-y-2.5 sm:grid-cols-[repeat(3,auto)] sm:justify-start">
            {meta.map((m) => (
              <li key={m.v} className="flex items-center gap-2.5">
                <m.icon aria-hidden className="h-10 w-10 shrink-0 rounded-full bg-white p-[9px] text-plum shadow-[inset_0_0_0_1px_#eadfbf]" />
                <span className="grid text-[0.8125rem] leading-tight text-ink-2">{m.k}<b className={`${head} text-[1.05rem] text-indigo`}>{m.v}</b></span>
              </li>
            ))}
          </ul>
          <div className="mt-5"><Countdown startsAt={ev.startsAt} endsAt={ev.endsAt} /></div>
          <div className="mt-6 flex flex-wrap gap-2.5 max-sm:grid max-sm:grid-cols-2">
            <ButtonLink href={eventPath(ev, "register")} className="max-sm:col-span-2">Visitor Registration</ButtonLink>
            <ButtonLink href={eventPath(ev)} variant="outline">View Agra Event</ButtonLink>
            <ButtonLink href={eventPath(ev, "book-stall")} variant="outline">Book a Stall</ButtonLink>
          </div>
        </div>
        <Reveal className="frame max-[959px]:order-first">
          <div className="photo aspect-[4/3] max-md:aspect-[16/10]"><Photo name="cityAgra" sizes="(min-width:960px) 50vw, 100vw" className="object-[50%_30%]" /></div>
          <div className="badge"><b>Free</b><span>Family entry &amp;<br />Kids Carnival</span></div>
          <p className="absolute right-2.5 top-2.5 z-[2] rounded-[3px] bg-[rgba(20,14,32,.5)] px-2 py-0.5 text-[0.6875rem] text-white">Illustrative city visual, not the venue</p>
        </Reveal>
      </div>
      <span aria-hidden className="gold-hair absolute inset-x-0 bottom-0 block" />
    </section>
  );
}

/* ───────────────────────── About ───────────────────────── */

export function AboutBrand({ cta = true }: { cta?: boolean }) {
  return (
    <section className="section bg-geo fade-edges" id="about">
      <div className="container-site grid items-center gap-10 min-[1000px]:grid-cols-[1fr_1.05fr] min-[1000px]:gap-14">
        <Reveal className="relative mx-auto w-full max-w-[470px] pr-[13%]">
          <div className="photo aspect-[1122/1402] shadow-[var(--shadow-lg)]"><Photo name="familyAisle" sizes="(min-width:1000px) 34vw, 90vw" className="object-[50%_40%]" /></div>
          <figure className="photo absolute bottom-[-4%] right-0 aspect-[3/2] w-[52%] border-[5px] border-white shadow-[var(--shadow-lg)]">
            <Photo name="heroConsult" sizes="260px" />
            <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[rgba(30,20,45,.85)] to-transparent px-2.5 pb-1.5 pt-5 text-[0.7rem] font-semibold text-white">Concept visual</figcaption>
          </figure>
        </Reveal>
        <div>
          <Eyebrow>Connecting Education &amp; Opportunities</Eyebrow>
          <h2 className="h-section mt-2">Bringing Schools, Parents and <span className="accent">Opportunities Together</span></h2>
          <p className="lede mt-3 !max-w-none">Choosing a school means comparing many options with limited time. Smart Mega School Admission Expo brings educational institutions and families into one convenient place, so parents can ask questions in person and schools can meet the families they hope to serve.</p>
          <ul className="triad mt-6">
            <li><b>Discover</b>Schools of different types under one roof</li>
            <li><b>Ask</b>Admission counselling, face to face</li>
            <li><b>Decide</b>Informed choices, made together</li>
          </ul>
          <div className="trust mt-6">
            <p className="text-[0.875rem] text-[#4a4656]">Organised by <strong className="text-indigo">{site.organiser}</strong></p>
            <p className="mt-1 text-[0.95rem]">The first edition takes place in Agra on 30–31 January 2027 at Holiday Inn Agra, MG Road.</p>
          </div>
          {cta && <div className="mt-6 flex flex-wrap gap-2.5"><ButtonLink href="/about-us">About the Platform</ButtonLink><ButtonLink href="/events" variant="outline">Our Exhibitions</ButtonLink></div>}
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── Cities ───────────────────────── */

export function CitiesGrid({ heading = true }: { heading?: boolean }) {
  // With a single announced city there is nothing to choose between, so the section is not shown.
  if (cities.length < 2) return null;
  return (
    <section className="section section-tint" id="cities">
      <div className="container-site">
        {heading && <Reveal className="mb-[clamp(1.6rem,1.3rem+1.2vw,2.4rem)]"><SectionHeading center eyebrow="Our Exhibitions · City by City" title="Connecting Education" accent="Across Cities" lead="Agra is the first edition. The cities below are planned next; dates and venues are published only once they are confirmed." /></Reveal>}
        <ul className="swipe grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {cities.map((c) => {
            const ev = getEventsForCity(c.slug)[0];
            return (
              <Reveal as="li" key={c.slug}>
                <Link href={ev ? eventPath(ev) : `/events/${c.slug}`} className="res group h-full">
                  <span className="relative block h-[170px] overflow-hidden bg-tint">
                    <Photo name={c.image} sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw" className="object-[50%_35%] transition-transform duration-[600ms] group-hover:scale-[1.04]" />
                    <span className={`absolute left-3 top-3 rounded-full px-3 py-1 text-[0.7rem] font-bold uppercase tracking-wider ${ev ? "bg-orange text-white" : "bg-white/95 text-indigo"}`}>{c.statusLabel}</span>
                  </span>
                  <span className="block p-4">
                    <small className={`${head} block text-[0.8125rem] font-bold uppercase tracking-[0.1em] text-orange-text`}>{c.state}</small>
                    <b className={`${head} block text-[1.5rem] leading-tight text-indigo`}>{c.name}</b>
                    <span className="mt-0.5 block text-[0.9rem] text-ink-2">{ev ? `${ev.dateLabel} · ${ev.venue.name}` : c.phase === 2 ? "Dates and venue to be announced" : "Future edition, not yet scheduled"}</span>
                    <span className="mt-2 inline-flex items-center gap-1 text-[0.875rem] font-bold text-plum">{ev ? "View event" : "Express interest"} <ArrowRight size={15} aria-hidden className="transition-transform group-hover:translate-x-1" /></span>
                  </span>
                </Link>
              </Reveal>
            );
          })}
        </ul>
        <p className="swipe-hint">Swipe for more</p>
        <div className="mt-4 grid gap-3 md:grid-cols-[1fr_auto] md:items-center">
          <ConceptNote>City visuals are illustrative and do not show event venues. Planned cities have no confirmed dates.</ConceptNote>
          <Link href="/contact-us" className="action !py-2.5"><i><MapPin size={20} aria-hidden /></i><span><b>Your city next?</b><small>Tell us where you would like to see the exhibition.</small></span></Link>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────── Three audience journeys (About page) ─────────────────── */

export function Audiences({ ev }: { ev: EventEdition }) {
  const items = [
    { icon: Users, k: "For Parents", t: "Discover schools, explore admissions and register for free.", cta: "Visitor Registration", href: eventPath(ev, "register") },
    { icon: School, k: "For Schools", t: "Showcase your institution and connect with prospective parents.", cta: "Exhibit With Us", href: "/exhibit-with-us" },
    { icon: Handshake, k: "For Sponsors", t: "Build meaningful connections with families and education professionals.", cta: "Become a Partner", href: "/sponsorship" },
  ];
  return (
    <section className="section">
      <div className="container-site">
        <Reveal className="mb-[clamp(1.6rem,1.3rem+1.2vw,2.4rem)]"><SectionHeading center eyebrow="Who It Is For" title="One Platform." accent="Opportunities for Everyone." /></Reveal>
        <ul className="grid gap-4 md:grid-cols-3">
          {items.map((it) => (
            <Reveal as="li" key={it.k} className="icard"><it.icon aria-hidden /><h3>{it.k}</h3><p>{it.t}</p><ButtonLink href={it.href} size="sm" className="mt-4">{it.cta}</ButtonLink></Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ─────────────────── Participating schools ─────────────────── */

export function ParticipatingSchools({ scope }: { scope?: EventEdition }) {
  const list = scope ? [scope] : events;
  const editions = list.map((e) => ({ id: e.id, label: `${cities.find((c) => c.slug === e.citySlug)?.name} ${e.edition}`, city: cities.find((c) => c.slug === e.citySlug)?.name ?? "" }));
  return (
    <section className="section" id="schools">
      <div className="container-site">
        <Reveal className="mb-[clamp(1.6rem,1.3rem+1.2vw,2.4rem)]"><SectionHeading center eyebrow="Participating Schools" title="Meet the Institutions" accent="Shaping Tomorrow" /></Reveal>
        <SchoolDirectory schools={list.flatMap((e) => e.schools)} editions={editions} exhibitHref={scope ? eventPath(scope, "exhibit") : "/exhibit-with-us"} />
      </div>
    </section>
  );
}

/* ─────────────────── Why parents should visit ─────────────────── */

export function WhyParents({ ev }: { ev: EventEdition }) {
  return (
    <section className="section section-tint" id="why-visit">
      <div className="container-site">
        <Reveal className="mb-[clamp(1.6rem,1.3rem+1.2vw,2.4rem)]"><SectionHeading center eyebrow="Why Parents Visit" title="Everything You Need to Make" accent="the Right School Choice" /></Reveal>
        <div className="grid gap-6 min-[1000px]:grid-cols-[0.85fr_1.15fr]">
          <div className="photo min-h-[300px] shadow-[var(--shadow-lg)] max-[559px]:aspect-[16/10] max-[559px]:min-h-0"><Photo name="heroConsult" sizes="(min-width:1000px) 40vw, 100vw" className="object-[45%_45%]" /></div>
          <div className="dash-box">
            <ol className="reasons">
              {parentBenefits.map((b) => <Reveal as="li" key={b.title}><b>{b.title}</b><span>{b.text}</span></Reveal>)}
            </ol>
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
              <ButtonLink href={eventPath(ev, "register")}>Visitor Registration</ButtonLink>
              <p className="note max-w-[22rem]">Visiting helps you compare schools. Admission decisions rest with each school.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────── School categories (full-bleed split) ─────────────────── */

export function SchoolCategories() {
  const stages = ["Play Group & Nursery", "LKG & UKG", "Primary · Class 1–5", "Middle · Class 6–8", "Secondary · Class 9–10", "Senior Secondary · Class 11–12"];
  const cats = [...schoolCategories.map((c) => ({ label: c.title, href: `/participating-schools?type=${c.slug}` })), ...stages.map((s) => ({ label: s, href: "" }))];
  return (
    <section className="opp" id="categories">
      <div className="opp-col">
        <Photo name="daySchool" sizes="(min-width:1000px) 50vw, 100vw" className="-z-10" />
        <Eyebrow light>School Categories</Eyebrow>
        <h2 className="mt-2">Four Kinds of Schools. <span>One Exhibition Floor.</span></h2>
        <p className="mt-3 max-w-[30rem] text-white/95">Day schools, boarding schools, play schools and preschools, and student hostels — for admissions from Play Group to Class 12.</p>
        <div className="mt-5 flex flex-wrap gap-2.5">
          <ButtonLink href="/participating-schools">Participating Schools</ButtonLink>
          <ButtonLink href="/for-parents" variant="glass">For Parents</ButtonLink>
        </div>
        <p className="mt-3 text-[0.8125rem] text-white/80">Concept visuals of each category, not specific participating schools.</p>
      </div>
      <div className="opp-col">
        <Photo name="preschool" sizes="(min-width:1000px) 50vw, 100vw" className="-z-10" />
        <ul className="cats">
          {cats.map((c, i) => (
            <Reveal as="li" key={c.label} className="cat">
              <i aria-hidden>{String(i + 1).padStart(2, "0")}</i>
              {c.href ? <Link href={c.href} className="hover:underline">{c.label}</Link> : c.label}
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
    <section className="section" id="boards">
      <div className="container-site grid gap-8 min-[1000px]:grid-cols-[4fr_8fr] min-[1000px]:gap-12">
        <div>
          <SectionHeading eyebrow="A Short Guide" title="Explore" accent="Education Boards" lead="Schools in India follow different boards. Knowing how they differ helps you ask better questions at each stall." />
          <p className="trust mt-5 text-[0.875rem] text-[#4a4656]">This is general information. It does not mean every board listed will be represented at a particular edition; the participating schools list shows each school&rsquo;s board once announced.</p>
        </div>
        <ul className="grid gap-3 sm:grid-cols-2">
          {boards.map((b, i) => (
            <Reveal as="li" key={b.code} className={`flex items-start gap-3.5 rounded-[14px] border border-[#ece2c4] bg-white p-4 transition-[box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_28px_-20px_rgba(54,49,95,.5)] ${i === boards.length - 1 ? "sm:col-span-2" : ""}`}>
              <span aria-hidden className={`${head} grid h-11 w-11 shrink-0 place-items-center rounded-xl text-[0.95rem] font-bold text-plum`} style={{ background: "linear-gradient(135deg,#fdf0e8,#f6e8f1)" }}>{String(i + 1).padStart(2, "0")}</span>
              <div><h3 className="text-[1.25rem] leading-tight">{b.code} <span className="text-[0.95rem] font-semibold text-orange-text">· {b.name}</span></h3><p className="mt-1 text-[0.9rem] leading-[1.5] text-ink-2">{b.text}</p></div>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ─────────────────── Kids Carnival ─────────────────── */

export function KidsCarnival({ ev, more = true }: { ev: EventEdition; more?: boolean }) {
  return (
    <section className="section section-tint" id="carnival">
      <div className="container-site">
        <Reveal className="mb-[clamp(1.6rem,1.3rem+1.2vw,2.4rem)]"><SectionHeading center eyebrow="Kids Carnival · Where Learning Meets Fun" title="An Exciting Weekend" accent="for the Entire Family" lead="While you speak with schools, children have a carnival of their own: games, rides and activities, free for visiting families." /></Reveal>
        <div className="collage min-[900px]:!grid-cols-[2fr_1fr] min-[900px]:!grid-rows-[230px_230px]">
          <figure><Photo name="heroCarnival" sizes="(min-width:900px) 66vw, 100vw" className="object-[50%_55%]" /></figure>
          <figure><Photo name="familyFun" sizes="(min-width:900px) 33vw, 50vw" /></figure>
          <figure><Photo name="creative" sizes="(min-width:900px) 33vw, 50vw" /></figure>
        </div>
        <h3 className="subtitle mb-6 mt-10">Carnival Highlights</h3>
        <ul className="swipe grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {carnivalHighlights.map((h) => (
            <Reveal as="li" key={h.title} className="attraction">
              <div className="relative aspect-[4/3]"><Photo name={h.image} sizes="(min-width:1024px) 25vw, 50vw" className="object-[50%_40%]" /></div>
              <div className="px-4 pb-[1.15rem] pt-4"><h4>{h.title}</h4><p>{h.text}</p></div>
            </Reveal>
          ))}
        </ul>
        <p className="swipe-hint">Swipe for more</p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-4 gap-y-3 text-center">
          <p className={`${head} inline-flex items-center gap-2 rounded-md border-l-[3px] border-gold bg-white px-4 py-2 text-[1.15rem] font-bold text-indigo shadow-[var(--shadow-card)]`}><Ticket size={18} aria-hidden className="text-orange" /> Free for visiting families · {ev.timingLabel}</p>
          <ButtonLink href={eventPath(ev, "register")}>Visitor Registration</ButtonLink>
          {more && <ButtonLink href="/kids-carnival" variant="outline">About the Carnival</ButtonLink>}
        </div>
        <ConceptNote className="mt-4 text-center" />
      </div>
    </section>
  );
}

/* ─────────────────── School Passport ─────────────────── */

export function Passport({ more = true }: { more?: boolean }) {
  const ev = events[0];
  const steps: [string, string][] = [
    ["Get your passport", "Register for free and receive your School Passport at registration."],
    ["Collect 5 stamps", "Visit school stalls and collect a stamp at each one."],
    ["Enter the lucky draw", "Five stamps enter your family into the grand lucky draw on Day 2."],
  ];
  return (
    <section className="section" id="passport">
      <div className="container-site">
        <div className="relative isolate overflow-hidden rounded-[20px] px-5 py-8 text-white shadow-[var(--shadow-lg)] sm:px-8 md:py-11 lg:px-12" style={{ background: "linear-gradient(135deg, var(--color-indigo) 0%, var(--color-deep) 45%, var(--color-plum) 100%)" }}>
          <span aria-hidden className="gold-hair absolute inset-x-0 top-0 block" />
          <span aria-hidden className="absolute -right-24 -top-24 -z-10 h-72 w-72 rounded-full bg-orange/25 blur-3xl" />
          <div className="grid items-center gap-8 min-[980px]:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] min-[980px]:gap-12">
            <div>
              <Eyebrow light>School Passport · Free for every family</Eyebrow>
              <h2 className="mt-2 text-[clamp(1.9rem,1.4rem+2.2vw,3rem)] uppercase leading-[1.02] text-white">Collect 5 Stamps. <span className="text-peach">Enter the Grand Lucky Draw.</span></h2>
              <p className="mt-3 max-w-[32rem] text-white/90">Your School Passport turns the visit into a game for the whole family. Meet schools, collect a stamp at each stall, and five stamps put you in the Day 2 lucky draw.</p>
              <div className="mt-6 flex flex-wrap gap-2.5">
                <ButtonLink href={eventPath(ev, "register")} size="lg">Get Your Free Passport</ButtonLink>
                {more && <ButtonLink href="/school-passport" size="lg" variant="glass">How It Works</ButtonLink>}
              </div>
              <p className="mt-4 text-[0.8125rem] text-white/75">The draw takes place on Day 2. Entering the draw does not guarantee a prize.</p>
            </div>
            <Reveal className="rounded-2xl bg-white p-5 text-ink shadow-[0_24px_50px_-24px_rgba(0,0,0,.6)] sm:p-6">
              <p className="flex items-center justify-between gap-3">
                <span className={`${head} text-[1.05rem] font-bold uppercase leading-tight tracking-[0.06em] text-indigo`}>Your School Passport</span>
                <span className="pill shrink-0 whitespace-nowrap">5 stamps = 1 entry</span>
              </p>
              <ol aria-label="Five stamps lead to one lucky draw entry" className="mt-4 grid grid-cols-6 items-start gap-1.5 sm:gap-2.5">
                {[1, 2, 3, 4, 5].map((n) => (
                  <li key={n} className="text-center">
                    <span className={`mx-auto grid aspect-square w-full max-w-[64px] place-items-center rounded-full border-2 ${n < 5 ? "border-plum bg-tint-plum text-plum" : "border-dashed border-orange bg-white text-orange-text"}`}>
                      {n < 5 ? <Check size={22} strokeWidth={3} aria-hidden /> : <b className={`${head} text-[1.3rem]`}>5</b>}
                    </span>
                    <small className="mt-1.5 block text-[0.68rem] font-semibold uppercase tracking-wide text-ink-2">Stamp {n}</small>
                  </li>
                ))}
                <li className="text-center">
                  <span className="mx-auto grid aspect-square w-full max-w-[64px] place-items-center rounded-full text-white shadow-[0_8px_18px_-8px_rgba(240,122,63,.9)]" style={{ background: "linear-gradient(135deg,#f07a3f,#b13f85)" }}><Gift size={24} aria-hidden /></span>
                  <small className="mt-1.5 block text-[0.68rem] font-bold uppercase tracking-wide text-plum">Lucky draw</small>
                </li>
              </ol>
              <ol className="mt-5 grid gap-3 border-t border-line pt-4">
                {steps.map(([t, d], i) => (
                  <li key={t} className="flex items-start gap-3">
                    <span aria-hidden className={`${head} mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-orange text-[1rem] font-bold text-white`}>{i + 1}</span>
                    <p className="leading-snug"><b className={`${head} block text-[1.15rem] text-indigo`}>{t}</b><span className="text-[0.9rem] text-ink-2">{d}</span></p>
                  </li>
                ))}
              </ol>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────── Why schools should exhibit ─────────────────── */

const benefitIcons = [MessagesSquare, PenLine, GraduationCap, Megaphone, Database, Handshake, Award];

export function ForSchools({ ev }: { ev: EventEdition }) {
  return (
    <section className="section" id="for-schools">
      <div className="container-site">
        <Reveal className="mb-[clamp(1.6rem,1.3rem+1.2vw,2.4rem)]"><SectionHeading center eyebrow="Exhibition for Schools" title="Connect With Parents." accent="Showcase Your School." lead="Grow your admission opportunities for the coming session by meeting families face to face." /></Reveal>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {exhibitorBenefits.map((b, i) => { const Icon = benefitIcons[i % benefitIcons.length]; return (
            <Reveal as="li" key={b.title} className="icard max-md:grid max-md:grid-cols-[auto_1fr] max-md:gap-x-3.5 max-md:!p-4"><Icon aria-hidden className="max-md:row-span-2" /><h3 className="max-md:!mt-0">{b.title}</h3><p>{b.text}</p></Reveal>
          ); })}
          <li className="flex flex-col justify-center rounded-2xl p-5 text-white" style={{ background: "var(--grad-panel)" }}>
            <p className={`${head} text-[1.35rem] font-bold leading-tight`}>{ev.totalStalls} stalls. Two days in Agra.</p>
            <p className="mt-1 text-[0.9rem] text-white/85">From {basePlusGst(33898)}, total {formatInr(40000)}.</p>
            <ButtonLink href="/exhibit-with-us" size="sm" className="mt-3 self-start">Exhibit With Us</ButtonLink>
          </li>
        </ul>
      </div>
    </section>
  );
}

/* ─────────────────── Stall packages ─────────────────── */

const priceText = (n: number | null) => (n === null ? "On request" : formatInr(n));

/** Reference-style rate card: headline price, one row per package, inclusions and a CTA strip. */
export function StallPricing({ ev }: { ev: EventEdition }) {
  const from = Math.min(...ev.stallPackages.flatMap((p) => (p.priceInr === null ? [] : [p.priceInr])));
  return (
    <section className="section section-tint" id="stall-pricing">
      <div className="container-site">
        <Reveal className="mb-[clamp(1.6rem,1.3rem+1.2vw,2.4rem)]"><SectionHeading center eyebrow="Stall Packages · Agra 2027" title="Stall Types." accent="Clear Prices." /></Reveal>
        <div className="price">
          <div className="price-main">
            <p className={`${head} text-[1rem] font-bold uppercase tracking-[0.14em] text-indigo`}>Exhibition stall · 2 m × 2 m</p>
            <p className="price-amount mt-2 !text-[clamp(2.4rem,1.6rem+3vw,3.6rem)]">{formatInr(33898)}</p>
            <p className={`${head} text-[1.35rem] font-bold text-orange-text`}>+ 18% GST</p>
            <p className={`${head} mt-1 text-[1.5rem] font-bold text-indigo`}>Total {formatInr(from)}</p>
            <p className="note mt-3">Basic Stall price. Hold your stall with a {formatInr(ev.tokenAmountInr)} token.</p>
          </div>
          <div className="grid content-start gap-2.5">
            {ev.stallPackages.map((p) => (
              <Reveal key={p.id} className="stall-row">
                <b>{p.name}{p.limited && <span className="ml-2 rounded bg-plum px-1.5 py-0.5 align-middle text-[0.68rem] font-bold uppercase tracking-wider text-white">Limited</span>}<small className="block">{p.size} · {p.openSides.toLowerCase()}</small></b>
                <span className="text-[0.95rem] font-bold text-plum">{p.basePriceInr === null ? p.priceNote : basePlusGst(p.basePriceInr)}</span>
                <strong>{p.priceInr === null ? priceText(p.priceInr) : <><small>Total</small> {formatInr(p.priceInr)}</>}</strong>
              </Reveal>
            ))}
            <div className="mt-2">
              <p className={`${head} mb-2 text-[1rem] font-bold uppercase tracking-[0.12em] text-indigo`}>Included in every stall</p>
              <CheckList items={ev.stallInclusions} />
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-3 border-t border-line pt-4 min-[900px]:col-span-2">
            <div className="flex flex-wrap gap-2.5 max-sm:w-full max-sm:[&>a]:flex-1">
              <ButtonLink href={eventPath(ev, "book-stall")}>Book Your School Stall</ButtonLink>
              <ButtonLink href={eventPath(ev, "floor-plan")} variant="outline">View Floor Plan</ButtonLink>
            </div>
            <p className="note max-w-[30rem] min-[900px]:text-right">Hold a stall for 7 days with a {formatInr(ev.tokenAmountInr)} token. Every payment must be complete by {ev.balanceDeadlineLabel}. Only {ev.totalStalls} stalls in total, first come, first served.</p>
          </div>
        </div>
      </div>
    </section>
  );
}

export function StallPackages({ ev }: { ev: EventEdition }) {
  return (
    <div id="packages" className="scroll-mt-24">
      <div className="grid gap-6 lg:grid-cols-2">
        {ev.stallPackages.map((p) => (
          <Reveal key={p.id} className="overflow-hidden rounded-xl border-t-[5px] border-orange bg-white shadow-[var(--shadow-lg)]">
            <div className="grid sm:grid-cols-[1fr_1.1fr]">
              <div className="grid place-items-center p-4" style={{ background: "linear-gradient(160deg,#fff6f1,#f8eef5)" }}>
                {p.id === "basic" || p.id === "corner" ? <StallIllustration type={p.id} /> : (
                  <p className={`${head} px-3 text-center text-[1.5rem] font-bold uppercase leading-tight tracking-[0.04em] text-plum`}>{p.id === "double" ? <>4 m × 2 m<span className="mt-1 block text-[0.95rem] tracking-[0.1em] text-indigo">Two basic stalls joined</span></> : <>Your size.<span className="block">Your design.</span></>}</p>
                )}
              </div>
              <div className="p-6">
                <p className={`${head} text-[0.9rem] font-bold uppercase tracking-[0.14em] text-orange-text`}>{p.openSides}{p.limited ? " · Limited" : ""}</p>
                <h3 className="text-3xl">{p.name}</h3>
                <p className={`${head} mt-2 text-[2.5rem] font-bold leading-none text-plum max-sm:text-4xl`}>{p.basePriceInr === null ? "Price on request" : formatInr(p.basePriceInr)}{p.basePriceInr !== null && <span className="ml-2 text-[1.25rem] text-orange-text">+ 18% GST</span>}</p>
                <p className={`${head} mt-1 text-[1.2rem] font-bold text-indigo`}>{p.priceInr === null ? p.priceNote : `Total ${formatInr(p.priceInr)}`}</p>
                <dl className="mt-4 space-y-1.5 text-sm">
                  <div className="flex justify-between gap-3 border-b border-line pb-1.5"><dt className="text-ink-2">Size</dt><dd className="font-semibold text-indigo">{p.size}</dd></div>
                  {p.bookingAmountInr !== null && <div className="flex justify-between gap-3 border-b border-line pb-1.5"><dt className="text-ink-2">Token to hold the stall</dt><dd className="font-semibold text-indigo">{formatInr(p.bookingAmountInr)}</dd></div>}
                  {p.balanceInr !== null ? <div className="flex justify-between gap-3"><dt className="text-ink-2">Balance within 7 days</dt><dd className="font-semibold text-indigo">{formatInr(p.balanceInr)}</dd></div>
                    : <div className="flex justify-between gap-3"><dt className="text-ink-2">Quotation</dt><dd className="font-semibold text-indigo">From the organiser</dd></div>}
                </dl>
                <ButtonLink href={`${eventPath(ev, "book-stall")}?package=${p.id}`} block className="mt-5">Enquire for a {p.name}</ButtonLink>
              </div>
            </div>
          </Reveal>
        ))}
      </div>
      <p className="note mt-3 text-center">Diagrams are illustrative. The inside of the stall is customised and fabricated by the exhibitor; the organiser provides the fascia name board.</p>
    </div>
  );
}

export function StallInclusions({ ev }: { ev: EventEdition }) {
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="card p-6 md:p-8">
        <h3 className={`${head} text-[1rem] font-bold uppercase tracking-[0.12em] text-indigo`}>Included in every stall</h3>
        <div className="mt-4"><CheckList items={ev.stallInclusions} /></div>
      </div>
      <div className="card p-6 md:p-8">
        <h3 className={`${head} text-[1rem] font-bold uppercase tracking-[0.12em] text-indigo`}>Also included for every school</h3>
        <div className="mt-4"><CheckList items={ev.schoolInclusions} /></div>
      </div>
      <div className="dash-box !p-6 md:!p-8">
        <h3 className={`${head} text-[1rem] font-bold uppercase tracking-[0.12em] text-indigo`}>Chargeable extras on demand</h3>
        <ul className="dots mt-4 grid gap-2">{ev.chargeableExtras.map((x) => <li key={x}>{x}</li>)}</ul>
        <p className="note mt-4">Charged as per requirement. Quote on request.</p>
      </div>
    </div>
  );
}

/* ─────────────────── Awards (image banner) ─────────────────── */

export function Awards({ more = true }: { more?: boolean }) {
  const ev = events[0];
  const day2 = ev.schedule[1]?.dateLabel ?? "Day 2";
  const gold = { background: "linear-gradient(135deg,#f3e2a9 0%,#c6a14b 55%,#a9842f 100%)" };
  const steps: [string, string][] = [
    ["Awards", "Presented on the exhibition stage on Day 2."],
    ["Prizes", "Given out during the closing ceremony."],
    ["Grand lucky draw", "For parents who collected 5 School Passport stamps."],
  ];
  return (
    <section className="on-dark relative isolate overflow-hidden text-white" id="awards" style={{ background: "radial-gradient(55% 70% at 82% 40%, rgba(198,161,75,.30), transparent 62%), radial-gradient(40% 55% at 0% 100%, rgba(143,29,109,.45), transparent 65%), linear-gradient(135deg,#17122b 0%,#231b47 55%,#3a1a4a 100%)" }}>
      <span aria-hidden className="gold-hair absolute inset-x-0 top-0 block" />
      <div className="container-site grid items-center gap-10 py-[clamp(3rem,2.2rem+3.6vw,5.5rem)] min-[980px]:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] min-[980px]:gap-14">
        <div>
          <p className={`${head} inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-[0.9rem] font-bold uppercase tracking-[0.14em] text-[#2a2140]`} style={gold}><Trophy size={15} aria-hidden />Day 2 Closing Ceremony</p>
          <h2 className="mt-4 text-[clamp(2.2rem,1.6rem+3vw,4rem)] uppercase leading-[0.96] !text-white">Awards, Prizes <span className="block bg-clip-text text-transparent" style={{ backgroundImage: "linear-gradient(90deg,#f3e2a9,#d9b866 45%,#f07a3f)" }}>&amp; Lucky Draw.</span></h2>
          <p className="mt-4 max-w-[36rem] text-[clamp(1rem,.95rem+.3vw,1.15rem)] text-white/90">The expo closes on Sunday evening with awards, prizes and the grand lucky draw, from 5:30 PM to 7:00 PM on the exhibition stage.</p>
          <ol className="mt-7 grid gap-3 sm:grid-cols-3">
            {steps.map(([t, d], i) => (
              <Reveal as="li" key={t} className="relative rounded-xl bg-white/[0.06] p-4 shadow-[inset_0_0_0_1px_rgba(232,212,156,.28)] backdrop-blur-sm">
                <span aria-hidden className={`${head} grid h-9 w-9 place-items-center rounded-full text-[1.05rem] font-bold text-[#2a2140]`} style={gold}>{i + 1}</span>
                <b className={`${head} mt-2.5 block text-[1.2rem] leading-tight text-white`}>{t}</b>
                <span className="mt-1 block text-[0.875rem] leading-snug text-white/80">{d}</span>
              </Reveal>
            ))}
          </ol>
          <div className="mt-7 flex flex-wrap gap-2.5">
            <ButtonLink href="/exhibit-with-us#enquire" size="lg">Book Your School Stall</ButtonLink>
            {more && <ButtonLink href="/school-excellence-awards" size="lg" variant="glass">About the Ceremony</ButtonLink>}
          </div>
          <p className="mt-4 max-w-[36rem] text-[0.8125rem] text-white/70">Award categories, prizes and the selection process will be announced by the organiser. Entering the lucky draw does not guarantee a prize.</p>
        </div>
        <Reveal className="relative mx-auto w-full max-w-[420px] max-[979px]:max-w-[340px]">
          <span aria-hidden className="absolute -inset-6 -z-10 rounded-full bg-[#c6a14b]/25 blur-3xl" />
          <div className="rounded-[22px] p-[3px] shadow-[0_30px_60px_-28px_rgba(0,0,0,.8)]" style={gold}>
            <div className="relative aspect-[4/5] overflow-hidden rounded-[19px] bg-[#0f1535]">
              <Photo name="awards" sizes="(min-width:980px) 420px, 340px" className="object-[50%_35%]" />
              <div aria-hidden className="absolute inset-x-0 bottom-0 h-2/5" style={{ background: "linear-gradient(0deg, rgba(15,12,34,.92), transparent)" }} />
              <p className="absolute inset-x-0 bottom-0 p-5 text-center">
                <span className={`${head} block text-[0.85rem] font-bold uppercase tracking-[0.2em] text-gold-lt`}>5:30 PM – 7:00 PM</span>
                <span className={`${head} mt-0.5 block text-[1.5rem] font-bold leading-tight text-white`}>{day2}</span>
                <span className="block text-[0.875rem] text-white/80">{ev.venue.name}</span>
              </p>
            </div>
          </div>
          <p className="mt-2.5 text-center text-[0.72rem] text-white/60">Concept visual, not the actual trophy</p>
        </Reveal>
      </div>
      <span aria-hidden className="gold-hair absolute inset-x-0 bottom-0 block" />
    </section>
  );
}

/* ─────────────────── Sponsors ─────────────────── */

export function Sponsors({ cta = true }: { cta?: boolean }) {
  return (
    <section className="on-dark relative py-[var(--section)] text-white" id="sponsors" style={{ background: "linear-gradient(160deg, var(--color-plum) 0%, var(--color-violet) 100%)" }}>
      <span aria-hidden className="gold-hair absolute inset-x-0 top-0 block" />
      <div className="container-site grid items-start gap-8 min-[960px]:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] min-[960px]:gap-12">
        <div>
          <Eyebrow light>Sponsors &amp; Partners</Eyebrow>
          <h2 className="mt-2 text-[length:var(--text-h2)] uppercase leading-none !text-white">Connect Your Brand <span className="block text-[#ffc3a3]">With the Education Community</span></h2>
          <p className="mt-3 text-white/90">Meet families making schooling decisions and the school leaders who serve them, in one room, over two days.</p>
          {cta && <div className="mt-5 flex flex-wrap gap-2.5"><ButtonLink href="/sponsorship">Become a Sponsorship Partner</ButtonLink></div>}
          <p className="mt-4 text-[0.875rem] text-white/85">Sponsorship options are shared on request.</p>
        </div>
        <div>
          <p className={`${head} mb-3 text-[1rem] font-bold uppercase tracking-[0.12em]`}>Who we work with</p>
          <ul className="grid grid-cols-2 gap-2 md:grid-cols-3">
            {sponsorAudiences.map((s, i) => (
              <li key={s} className="flex items-center gap-2.5 rounded-[10px] bg-white/[0.08] px-3 py-2.5 text-[0.9375rem] font-semibold leading-tight shadow-[inset_0_0_0_1px_rgba(255,255,255,.16)] max-md:items-start max-md:text-[0.8rem]">
                <b aria-hidden className={`${head} grid h-7 w-7 shrink-0 place-items-center rounded-full text-[0.8rem] text-gold-lt shadow-[inset_0_0_0_1px_#e8d49c]`}>{String(i + 1).padStart(2, "0")}</b>{s}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────── Programme ─────────────────── */

export function Programme({ ev, heading = true }: { ev: EventEdition; heading?: boolean }) {
  return (
    <section className="section section-tint" id="schedule">
      <div className="container-site">
        {heading && <Reveal className="mb-[clamp(1.6rem,1.3rem+1.2vw,2.4rem)]"><SectionHeading center eyebrow="Event Schedule" title="Two Days," accent="One Hall" /></Reveal>}
        <ul className="swipe grid gap-4 md:grid-cols-3">
          {ev.schedule.map((d) => (
            <Reveal as="li" key={d.id} className="day">
              <p className="day-head"><span className="text-[1.3rem] uppercase tracking-[0.04em]">{d.label}</span><span className="text-[0.95rem] font-semibold">{d.dateLabel}</span></p>
              <div className="p-[1.1rem]">
                <p className="day-theme">{d.theme}</p>
                <dl className="mt-2.5 grid gap-1.5 text-[0.95rem]">
                  {(d.timings ?? d.items.map((x) => [x, ""] as [string, string])).map(([what, when]) => (
                    <div key={what} className="flex items-baseline justify-between gap-3 border-b border-line/70 pb-1.5 last:border-0"><dt className="text-ink">{what}</dt><dd className="shrink-0 whitespace-nowrap font-bold text-indigo">{when}</dd></div>
                  ))}
                </dl>
              </div>
            </Reveal>
          ))}
          <Reveal as="li" className="day">
            <p className="day-head"><span className="text-[1.3rem] uppercase tracking-[0.04em]">Both Days</span><span className="text-[0.95rem] font-semibold">10 AM – 6 PM</span></p>
            <div className="p-[1.1rem]"><p className="day-theme">Explore &amp; Enjoy</p><ul className="dots mt-2.5 grid gap-1.5"><li>School stalls open for admission enquiries</li><li>Free Kids Carnival: games, rides and activities</li><li>School Passport stamp collection</li></ul></div>
          </Reveal>
        </ul>
        <p className="swipe-hint">Swipe for more</p>
        <p className="note mt-5 text-center">Kids Carnival: open 10 AM to 6 PM both days, free for visiting families. Timings are as per the event brochure and may change.</p>
        <div className="mt-5 flex flex-wrap justify-center gap-2.5">
          <ButtonLink href={eventPath(ev, "schedule")} variant="outline">Full Schedule</ButtonLink>
          <a href={`/api/calendar?event=${ev.id}`} className="btn btn-outline">Add to Calendar</a>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────── Gallery preview ─────────────────── */

export function ExperiencePreview() {
  const shots = ["heroHall", "carnivalGames", "exhibitorStall", "talentShow", "counselling"] as const;
  return (
    <section className="section" id="experience">
      <div className="container-site">
        <Reveal className="mb-[clamp(1.6rem,1.3rem+1.2vw,2.4rem)]"><SectionHeading center eyebrow="Gallery · The Exhibition Experience" title="What a Visit" accent="Will Feel Like" lead="The first edition is still ahead of us, so there are no event photographs yet. These are concept visuals created to show the experience we are building." /></Reveal>
        <div className="collage">
          {shots.map((s, i) => <figure key={s}><Photo name={s} sizes={i === 0 ? "(min-width:900px) 50vw, 100vw" : "(min-width:900px) 25vw, 50vw"} /></figure>)}
        </div>
        <div className="mt-6 text-center"><ButtonLink href="/gallery" variant="outline">Open the Concept Gallery</ButtonLink></div>
      </div>
    </section>
  );
}

/* ─────────────────── Venue ─────────────────── */

export function HomeVenue({ ev }: { ev: EventEdition }) {
  const maps = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(ev.venue.mapsQuery)}`;
  return (
    <section className="section section-tint" id="venue">
      <div className="container-site grid items-center gap-8 min-[900px]:grid-cols-2 min-[900px]:gap-12">
        <Reveal className="photo aspect-[3/2] shadow-[var(--shadow-lg)]">
          <Photo name="agraHero" />
          <p className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[rgba(30,20,45,.85)] to-transparent px-3 pb-2 pt-8 text-[0.75rem] text-white">Concept visual of the exhibition hall, not a photograph of the venue</p>
        </Reveal>
        <div>
          <SectionHeading eyebrow="Event Venue" title={`${ev.venue.name},`} accent="MG Road, Agra" />
          <dl className="rows mt-4">
            <div><dt>Address</dt><dd>{ev.venue.name}, {ev.venue.address}</dd></div>
            <div><dt>Dates</dt><dd>{ev.dateLabel} ({ev.daysLabel})</dd></div>
            <div><dt>Timings</dt><dd>{ev.timingLabel}</dd></div>
            <div><dt>Organiser</dt><dd>{site.organiser}</dd></div>
            <div><dt>Contact</dt><dd>{ev.contact.person} · <a className="text-plum underline" href={`tel:${ev.contact.phoneE164}`}>{ev.contact.phoneDisplay}</a></dd></div>
          </dl>
          <div className="mt-5 flex flex-wrap gap-2.5">
            <ButtonLink href={maps}>Get Directions</ButtonLink>
            <a href={`/api/calendar?event=${ev.id}`} className="btn btn-outline">Add to Calendar</a>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────── FAQ ─────────────────── */

export function FaqList({ items }: { items: Faq[] }) {
  return (
    <div className="faq">
      {items.map((f) => (
        <details key={f.q}>
          <summary>{f.q}<i aria-hidden>+</i></summary>
          <p className="answer">{f.a}</p>
        </details>
      ))}
    </div>
  );
}

export function FaqSection({ groups, limit, title = "Questions,", accent = "Answered" }: { groups?: Faq["group"][]; limit?: number; title?: string; accent?: string }) {
  const items = allFaqs.filter((f) => !groups || groups.includes(f.group)).slice(0, limit);
  return (
    <section className="section bg-geo fade-edges" id="faqs">
      <div className="container-site">
        <Reveal className="mb-[clamp(1.6rem,1.3rem+1.2vw,2.4rem)]"><SectionHeading center eyebrow="FAQ" title={title} accent={accent} /></Reveal>
        <FaqList items={items} />
        {limit && <div className="mt-6 text-center"><ButtonLink href="/faqs" variant="outline">All FAQs</ButtonLink></div>}
      </div>
    </section>
  );
}

/* ─────────────────── Final CTA (split panel) ─────────────────── */

export function FinalCta({ ev }: { ev: EventEdition }) {
  const paths = [
    { icon: Ticket, t: "Visitor Registration", d: "Free entry for families, both days.", href: eventPath(ev, "register") },
    { icon: LayoutGrid, t: "Book Your School Stall", d: `From ${formatInr(40000)} including GST.`, href: eventPath(ev, "book-stall") },
    { icon: Handshake, t: "Become a Sponsorship Partner", d: "Options shared on request.", href: "/sponsorship" },
  ];
  return (
    <>
      <section className="vr" id="get-started">
        <div className="container-site vr-grid">
          <div className="vr-intro">
            <Photo name="heroHall" sizes="(min-width:960px) 50vw, 100vw" className="object-[40%_35%]" />
            <div className="vr-copy">
              <Eyebrow light>Free Visitor Registration</Eyebrow>
              <h2 className="vr-title">Your Next Educational Opportunity Starts Here.</h2>
              <p className="max-w-[34rem] text-white/95">Register your family for free, reserve a stall for your school, or talk to us about partnering.</p>
              <ul className="mt-4 flex flex-wrap gap-1.5">
                <li className="chip chip-hl">Free entry</li><li className="chip">{ev.dateLabel}</li><li className="chip">{ev.venue.name}, Agra</li><li className="chip">{ev.classes}</li>
              </ul>
            </div>
          </div>
          <div className="form-card grid content-center gap-3">
            <div>
              <h3 className="text-[1.6rem]">Choose Your Next Step</h3>
              <p className="mt-0.5 text-[0.9375rem] text-ink-2">Three ways to take part in the Agra edition.</p>
            </div>
            {paths.map((p) => (
              <Link key={p.t} href={p.href} className="action group"><i><p.icon size={20} aria-hidden /></i><span className="flex-1"><b>{p.t}</b><small>{p.d}</small></span><ArrowRight size={18} aria-hidden className="text-orange transition-transform group-hover:translate-x-1" /></Link>
            ))}
            <div className="mt-1 flex flex-wrap gap-2.5 border-t border-dashed border-[#cdb5c6] pt-4 [&>a]:flex-1">
              <TrackedLink href={`tel:${site.contact.phoneE164}`} event="phone_clicked" placement="final_cta" className="btn btn-outline btn-sm"><Phone size={16} aria-hidden />{site.contact.phoneDisplay}</TrackedLink>
              <TrackedLink href={whatsappLink("Hello, I would like to know more about the Smart Mega School Admission Expo.")} event="whatsapp_clicked" placement="final_cta" className="btn btn-wa btn-sm"><MessageCircle size={16} aria-hidden />WhatsApp</TrackedLink>
            </div>
            <p className="text-center text-[0.8125rem] text-ink-2">{site.contact.person}, {site.organiser}</p>
          </div>
        </div>
      </section>
    </>
  );
}

export function FootfallPlan() {
  return (
    <div className="grid gap-8 lg:grid-cols-2 lg:items-center">
      <div>
        <SectionHeading eyebrow="Parent Footfall Strategy" title="How We Plan to" accent="Bring Parents In" />
        <p className="lede mt-3">The organiser&rsquo;s marketing plan for the Agra edition combines online registration campaigns with on-ground visibility across the city. The target is approximately 1,000+ registered families across the two days. Every visitor registers free at entry.</p>
        <p className="trust mt-4 text-[0.875rem]">These are planned activities and a registration target, not completed campaigns or guaranteed footfall.</p>
      </div>
      <ol className="dash-box reasons">
        {footfallPlan.map((s) => <li key={s} className="!py-3"><b className="!text-[1.15rem]">{s}</b></li>)}
      </ol>
    </div>
  );
}
