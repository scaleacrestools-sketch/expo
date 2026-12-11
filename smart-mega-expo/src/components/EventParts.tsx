import Link from "next/link";
import { CalendarDays, Clock, School, Ticket } from "lucide-react";
import type { EventEdition } from "@/lib/types";
import { eventPath } from "@/data/events";
import { site, whatsappLink } from "@/data/site";
import { Breadcrumbs, ButtonLink, Eyebrow, Photo, SectionHeading } from "./ui";
import { Reveal } from "./Reveal";
import { TrackedLink } from "./TrackedLink";
import { ParentRegistrationForm } from "./forms/ParentRegistrationForm";

const head = "font-[family-name:var(--font-head)]";

export function EventSubnav({ ev, cityName }: { ev: EventEdition; cityName: string }) {
  const links = [["Overview", ""], ["Schools", "schools"], ["Schedule", "schedule"], ["Floor Plan", "floor-plan"], ["Exhibit", "exhibit"], ["Sponsorship", "sponsorship"]];
  return (
    <nav aria-label={`${cityName} ${ev.edition} event`} className="relative bg-tint-2">
      <div className="container-site flex items-center gap-3 overflow-x-auto py-1.5 [scrollbar-width:none]">
        <span className={`${head} shrink-0 rounded-full bg-white px-3 py-1 text-[0.95rem] font-bold uppercase tracking-[0.06em] text-plum shadow-[inset_0_0_0_1px_#eadfbf]`}>{cityName} {ev.edition}</span>
        <ul className="flex items-center">
          {links.map(([l, s]) => <li key={l}><Link href={eventPath(ev, s)} className="hx-link !text-[0.88rem]">{l}</Link></li>)}
        </ul>
        <Link href={eventPath(ev, "register")} className="btn btn-primary ml-auto !min-h-[36px] shrink-0 !px-3.5 !text-[0.9rem]">Free Entry Pass</Link>
      </div>
      <span aria-hidden className="gold-hair absolute inset-x-0 bottom-0 block" />
    </nav>
  );
}

export function EventHero({ ev, cityName }: { ev: EventEdition; cityName: string }) {
  return (
    <section className="hero">
      <div className="hero-media absolute inset-0 -z-20 overflow-hidden"><Photo name="agraHero" priority sizes="100vw" /></div>
      <div className="hero-shade" />
      <div className="container-site hero-inner">
        <div className="max-w-[680px]">
          <div className="mb-4 max-md:hidden"><Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Our Exhibitions", href: "/events" }, { label: `${cityName} ${ev.edition}` }]} /></div>
          <p className="hero-eyebrow"><i><School size={15} aria-hidden /></i>Admissions {ev.admissionSession} · {ev.classes}</p>
          <h1>Find Your Child&rsquo;s Next School. <span>All Under One Roof in {cityName}.</span></h1>
          <p className="mt-3 max-w-[34rem] text-[clamp(1rem,0.95rem+0.3vw,1.15rem)] md:text-white/95 md:[text-shadow:0_1px_12px_rgba(0,0,0,.5)] max-md:text-ink-2">Meet school representatives, explore admission opportunities and enjoy a fun-filled Kids Carnival at the Smart Mega School Admission Expo {ev.year}.</p>
          <p className={`${head} mt-4 text-[clamp(1.15rem,1rem+0.6vw,1.55rem)] font-bold tracking-[0.02em] md:[text-shadow:0_1px_12px_rgba(0,0,0,.55)]`}>
            {ev.dateLabel}<i aria-hidden className="mx-2 not-italic text-peach max-md:text-gold">|</i>Holiday Inn, {ev.venue.address}
          </p>
          <ul className="hero-facts mt-4">
            <li><CalendarDays aria-hidden /><span><small>Days</small><b>{ev.daysLabel}</b></span></li>
            <li><Clock aria-hidden /><span><small>Timings</small><b>10 AM – 6 PM</b></span></li>
            <li><Ticket aria-hidden /><span><small>Kids Carnival included</small><b>Free Entry for Families</b></span></li>
          </ul>
          <div className="mt-6 flex flex-wrap gap-3 max-md:grid max-md:grid-cols-2 max-md:gap-2.5">
            <ButtonLink href="#hero-form" size="lg" className="max-md:!min-h-[48px] max-md:!px-2 max-md:!text-base">Register for Free</ButtonLink>
            <ButtonLink href={eventPath(ev, "book-stall")} size="lg" variant="glass" className="max-md:!min-h-[48px] max-md:!px-2 max-md:!text-base">Book Your School Stall</ButtonLink>
          </div>
        </div>
        <aside aria-label="Register for free entry" className="qform" id="hero-form">
          <div>
            <p className="qform-title">Register for Free Entry</p>
            <p className="qform-sub">Discover the right educational opportunities for your child.</p>
          </div>
          <ParentRegistrationForm variant="hero" eventId={ev.id} eventName={ev.name} days={ev.schedule.map((d) => d.label)} />
        </aside>
      </div>
      <p className="hero-credit !bottom-[calc(52px+0.5rem)]">Concept visual, not a photograph of the venue or a past event</p>
    </section>
  );
}

export function VenueSection({ ev }: { ev: EventEdition }) {
  const maps = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(ev.venue.mapsQuery)}`;
  return (
    <section className="section" id="venue">
      <div className="container-site grid items-center gap-8 min-[900px]:grid-cols-2 min-[900px]:gap-12">
        <Reveal className="photo on-dark relative isolate flex aspect-[3/2] flex-col justify-end bg-indigo p-6 text-white shadow-[var(--shadow-lg)]">
          <svg viewBox="0 0 400 300" className="absolute inset-0 -z-10 h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden>
            <rect width="400" height="300" fill="#36315f" /><g stroke="#4b325f" strokeWidth="14" fill="none"><path d="M-10 210H410M140-10V310M-10 90l420 60" /></g><g stroke="#7a4a8c" strokeWidth="5" fill="none"><path d="M-10 150H410M260-10V310M60-10l120 320" /></g>
            <circle cx="140" cy="118" r="34" fill="#f07a3f" opacity=".25" /><path d="M140 84c-13 0-23 10-23 22 0 17 23 40 23 40s23-23 23-40c0-12-10-22-23-22Z" fill="#f07a3f" /><circle cx="140" cy="106" r="8" fill="#fff" />
          </svg>
          <p className={`${head} text-[0.95rem] font-bold uppercase tracking-[0.14em] text-gold-lt`}>Venue</p>
          <p className={`${head} text-4xl font-bold leading-none`}>{ev.venue.name}</p>
          <p className="mt-1 text-white/90">{ev.venue.address}</p>
          <p className="mt-1 text-xs text-white/70">Schematic map graphic. Use Get Directions for the live map.</p>
        </Reveal>
        <div>
          <SectionHeading eyebrow="Venue & Directions" title={`${ev.venue.name},`} accent="MG Road, Agra" />
          <dl className="rows mt-4">
            {[["Address", `${ev.venue.name}, ${ev.venue.address}`], ["Dates", `${ev.dateLabel} (${ev.daysLabel})`], ["Timings", ev.timingLabel], ["Organiser", site.organiser], ["Contact", `${ev.contact.person} · ${ev.contact.phoneDisplay}`]].map(([k, v]) => (
              <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
            ))}
          </dl>
          <div className="mt-5 flex flex-wrap gap-2.5">
            <ButtonLink href={maps}>Get Directions</ButtonLink>
            <a href={`/api/calendar?event=${ev.id}`} className="btn btn-outline">Add to Calendar</a>
            <TrackedLink href={whatsappLink(`Hello, I have a question about the ${ev.name}.`, ev.contact.whatsapp)} event="whatsapp_clicked" placement="venue" className="btn btn-wa">WhatsApp Us</TrackedLink>
          </div>
        </div>
      </div>
    </section>
  );
}

export function RegisterSection({ ev }: { ev: EventEdition }) {
  const days = ev.schedule.map((d) => `${d.label} – ${d.dateLabel.split(",")[0]}`);
  return (
    <section className="vr" id="register">
      <div className="container-site vr-grid">
        <div className="vr-intro max-md:!min-h-[260px]">
          <Photo name="heroConsult" sizes="(min-width:960px) 50vw, 100vw" className="object-[40%_35%]" />
          <div className="vr-copy">
            <Eyebrow light>Free Visitor Registration</Eyebrow>
            <h2 className="vr-title">Get Your Free Entry Pass</h2>
            <p className="max-w-[34rem] text-white/95">One registration covers your family for both days, including the Kids Carnival and your School Passport.</p>
            <ul className="mt-4 flex flex-wrap gap-1.5">
              <li className="chip chip-hl">Free entry</li><li className="chip">{ev.dateLabel}</li><li className="chip">{ev.venue.name}</li><li className="chip">{ev.classes}</li>
            </ul>
          </div>
        </div>
        <div className="form-card">
          <h3 className="text-[1.6rem]">Parent Registration</h3>
          <p className="mb-4 mt-0.5 text-[0.9375rem] text-ink-2">Takes about a minute. Fields marked * are required.</p>
          <ParentRegistrationForm eventId={ev.id} eventName={ev.name} days={days} />
        </div>
      </div>
    </section>
  );
}
