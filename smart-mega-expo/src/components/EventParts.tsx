import Link from "next/link";
import { CalendarDays, Clock, MapPin } from "lucide-react";
import type { EventEdition } from "@/lib/types";
import { eventPath, eventStatusLabel } from "@/data/events";
import { site, whatsappLink } from "@/data/site";
import { Breadcrumbs, ButtonLink, Eyebrow, Photo, SectionHeading } from "./ui";
import { Countdown } from "./Countdown";
import { TrackedLink } from "./TrackedLink";
import { ParentRegistrationForm } from "./forms/ParentRegistrationForm";

export function EventSubnav({ ev, cityName }: { ev: EventEdition; cityName: string }) {
  const links = [["Overview", ""], ["Schools", "schools"], ["Schedule", "schedule"], ["Floor Plan", "floor-plan"], ["Exhibit", "exhibit"], ["Sponsorship", "sponsorship"]];
  return (
    <nav aria-label={`${cityName} ${ev.edition} event`} className="border-b border-line bg-tint">
      <div className="container-site flex items-center gap-4 overflow-x-auto py-2 text-sm [scrollbar-width:none]">
        <span className="shrink-0 font-[family-name:var(--font-head)] text-base font-bold uppercase tracking-wide text-navy">{cityName} {ev.edition}</span>
        <ul className="flex items-center gap-1">
          {links.map(([l, s]) => <li key={l}><Link href={eventPath(ev, s)} className="block whitespace-nowrap rounded px-3 py-2 font-semibold text-navy hover:bg-white hover:text-royal">{l}</Link></li>)}
        </ul>
        <Link href={eventPath(ev, "register")} className="btn btn-primary btn-sm ml-auto shrink-0">Free Entry Pass</Link>
      </div>
    </nav>
  );
}

export function EventHero({ ev, cityName }: { ev: EventEdition; cityName: string }) {
  return (
    <section className="on-dark relative isolate overflow-hidden bg-navy-deep pb-24 pt-8 text-white md:pb-28 md:pt-12">
      <Photo name="agraHero" priority sizes="100vw" className="-z-20" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-navy-deep/95 via-navy-deep/80 to-navy-deep/35" />
      <div className="container-site">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Our Exhibitions", href: "/events" }, { label: `${cityName} ${ev.edition}` }]} />
        <div className="mt-6 grid items-center gap-10 lg:grid-cols-[1.25fr_0.9fr]">
          <div>
            <p className="rise inline-flex rounded-full border border-white/35 bg-navy-deep/50 px-4 py-1.5 font-[family-name:var(--font-head)] text-[0.8rem] font-semibold uppercase tracking-[0.14em] sm:text-[0.9rem]">Admissions {ev.admissionSession} | {ev.classes}</p>
            <h1 className="h-display rise rise-1 mt-5 text-balance !text-white">Find Your Child&rsquo;s Next School, <span className="accent">All Under One Roof in {cityName}.</span></h1>
            <p className="rise rise-2 mt-5 max-w-xl text-lg text-white/90">Meet school representatives, explore admission opportunities and enjoy a fun-filled Kids Carnival at the Smart Mega School Admission Expo {ev.year}.</p>
            <ul className="rise rise-3 mt-6 flex flex-wrap gap-x-6 gap-y-2 font-[family-name:var(--font-head)] text-xl font-semibold">
              <li className="flex items-center gap-2"><CalendarDays size={19} className="text-yellow" aria-hidden />{ev.dateLabel}</li>
              <li className="flex items-center gap-2"><Clock size={19} className="text-yellow" aria-hidden />10 AM – 6 PM</li>
              <li className="flex items-center gap-2"><MapPin size={19} className="text-yellow" aria-hidden />Holiday Inn, {ev.venue.address}</li>
            </ul>
            <div className="rise rise-4 mt-7 flex flex-wrap gap-3">
              <ButtonLink href={eventPath(ev, "register")} size="lg">Get Your Free Entry Pass</ButtonLink>
              <ButtonLink href={eventPath(ev, "book-stall")} size="lg" variant="glass">Book Your School Stall</ButtonLink>
            </div>
          </div>
          <aside aria-label="Countdown" className="rise rise-4 rounded-[var(--radius-lg)] border-t-4 border-yellow bg-white p-6 text-ink shadow-[var(--shadow-lg)]">
            <p className="flex items-center justify-between gap-3"><span className="font-[family-name:var(--font-head)] text-sm font-bold uppercase tracking-[0.14em] text-magenta-text">Doors open in</span><span className="rounded-full bg-tint px-3 py-1 text-xs font-bold text-navy">{eventStatusLabel[ev.status]}</span></p>
            <div className="mt-4"><Countdown startsAt={ev.startsAt} endsAt={ev.endsAt} /></div>
            <dl className="mt-5 divide-y divide-line border-t border-line text-sm">
              <div className="flex justify-between gap-4 py-2.5"><dt className="text-ink-2">Days</dt><dd className="text-right font-semibold">{ev.daysLabel}</dd></div>
              <div className="flex justify-between gap-4 py-2.5"><dt className="text-ink-2">Venue</dt><dd className="text-right font-semibold">{ev.venue.name}</dd></div>
              <div className="flex justify-between gap-4 py-2.5"><dt className="text-ink-2">Entry</dt><dd className="text-right font-semibold">Free for families</dd></div>
            </dl>
            <ButtonLink href="#register" block className="mt-4">Register in One Minute</ButtonLink>
          </aside>
        </div>
      </div>
    </section>
  );
}

export function VenueSection({ ev }: { ev: EventEdition }) {
  const maps = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(ev.venue.mapsQuery)}`;
  return (
    <section className="section" id="venue">
      <div className="container-site grid items-center gap-10 lg:grid-cols-2">
        <div className="on-dark relative isolate flex min-h-[300px] flex-col justify-end overflow-hidden rounded-[var(--radius-lg)] bg-navy p-7 text-white shadow-[var(--shadow-lg)]">
          <svg viewBox="0 0 400 300" className="absolute inset-0 -z-10 h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden>
            <rect width="400" height="300" fill="#112b72" /><g stroke="#1945bc" strokeWidth="14" fill="none"><path d="M-10 210H410M140-10V310M-10 90l420 60" /></g><g stroke="#2a59d6" strokeWidth="5" fill="none"><path d="M-10 150H410M260-10V310M60-10l120 320" /></g>
            <circle cx="140" cy="118" r="34" fill="#ffd52a" opacity=".25" /><path d="M140 84c-13 0-23 10-23 22 0 17 23 40 23 40s23-23 23-40c0-12-10-22-23-22Z" fill="#ffd52a" /><circle cx="140" cy="106" r="8" fill="#112b72" />
          </svg>
          <p className="font-[family-name:var(--font-head)] text-sm font-semibold uppercase tracking-[0.16em] text-yellow">Venue</p>
          <p className="font-[family-name:var(--font-head)] text-4xl font-bold">{ev.venue.name}</p>
          <p className="text-white/90">{ev.venue.address}</p>
          <p className="mt-1 text-xs text-white/60">Schematic map graphic. Use Get Directions for the live map.</p>
        </div>
        <div>
          <SectionHeading eyebrow="Venue & Directions" title={`${ev.venue.name},`} accent="MG Road, Agra" />
          <dl className="mt-6 divide-y divide-line border-y border-line text-[0.98rem]">
            {[["Address", `${ev.venue.name}, ${ev.venue.address}`], ["Dates", `${ev.dateLabel} (${ev.daysLabel})`], ["Timings", ev.timingLabel], ["Organiser", site.organiser], ["Contact", `${ev.contact.person} · ${ev.contact.phoneDisplay}`]].map(([k, v]) => (
              <div key={k} className="grid grid-cols-[7rem_1fr] gap-3 py-3"><dt className="font-[family-name:var(--font-head)] text-[0.82rem] font-bold uppercase tracking-[0.12em] text-magenta-text">{k}</dt><dd>{v}</dd></div>
            ))}
          </dl>
          <div className="mt-6 flex flex-wrap gap-3">
            <ButtonLink href={maps}>Get Directions</ButtonLink>
            <a href={`/api/calendar?event=${ev.id}`} className="btn btn-outline">Add to Calendar</a>
            <TrackedLink href={whatsappLink(`Hello, I have a question about the ${ev.name}.`, ev.contact.whatsapp)} event="whatsapp_clicked" placement="venue" className="btn btn-outline">WhatsApp Us</TrackedLink>
          </div>
        </div>
      </div>
    </section>
  );
}

export function RegisterSection({ ev }: { ev: EventEdition }) {
  const days = ev.schedule.map((d) => `${d.label} – ${d.dateLabel.split(",")[0]}`);
  return (
    <section className="section bg-tint" id="register">
      <div className="container-site grid gap-8 lg:grid-cols-[0.85fr_1.15fr]">
        <div className="on-dark relative isolate flex min-h-[340px] flex-col justify-end overflow-hidden rounded-[var(--radius-lg)] p-7 text-white shadow-[var(--shadow-lg)]">
          <Photo name="counselling" sizes="(min-width:1024px) 40vw, 100vw" className="-z-20" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-t from-navy-deep via-navy-deep/60 to-transparent" />
          <Eyebrow light>For Parents</Eyebrow>
          <h2 className="h-section mt-2 !text-white">Get Your Free <span className="accent">Entry Pass</span></h2>
          <p className="mt-3 text-white/90">One registration covers your family for both days, including the Kids Carnival and your School Passport.</p>
          <ul className="mt-4 flex flex-wrap gap-2 text-xs font-bold">
            <li className="rounded-full bg-yellow px-3 py-1 text-navy-deep">Free entry</li><li className="rounded-full border border-white/50 px-3 py-1">{ev.dateLabel}</li><li className="rounded-full border border-white/50 px-3 py-1">{ev.venue.name}</li>
          </ul>
        </div>
        <div className="card border-t-4 border-t-yellow p-5 md:p-8">
          <h3 className="text-3xl">Parent registration</h3>
          <p className="mb-5 mt-1 text-sm text-ink-2">Takes about a minute. Fields marked * are required.</p>
          <ParentRegistrationForm eventId={ev.id} eventName={ev.name} days={days} />
        </div>
      </div>
    </section>
  );
}
