import { Download, MessageCircle, Phone } from "lucide-react";
import type { EventEdition } from "@/lib/types";
import { eventPath, formatInr, stallLayouts } from "@/data/events";
import { exhibitorBenefits, faqs, sponsorAudiences } from "@/data/content";
import { whatsappLink } from "@/data/site";
import { ButtonLink, CheckList, Eyebrow, Photo, SectionHeading } from "./ui";
import { Reveal } from "./Reveal";
import { FloorPlan } from "./FloorPlan";
import { TrackedLink } from "./TrackedLink";
import { ExhibitorLeadForm } from "./forms/ExhibitorLeadForm";
import { SponsorForm } from "./forms/SponsorForm";
import { Awards, FaqList, FootfallPlan, Networking, Passport, StallInclusions, StallPackages, StatsBand } from "./sections";

const WA_STALL = "Hello, I would like to enquire about booking a stall at the Smart Mega School Admission Expo 2027, Agra.";

export function ExhibitorLeadSection({ ev, defaultStall, defaultPackage }: { ev: EventEdition; defaultStall?: number; defaultPackage?: "basic" | "corner" }) {
  return (
    <section className="section bg-tint" id="enquire">
      <div className="container-site grid gap-8 lg:grid-cols-[0.85fr_1.15fr]">
        <div className="on-dark relative isolate flex min-h-[360px] flex-col justify-end overflow-hidden rounded-[var(--radius-lg)] p-7 text-white shadow-[var(--shadow-lg)]">
          <Photo name="exhibitorStall" sizes="(min-width:1024px) 40vw, 100vw" className="-z-20" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-t from-navy-deep via-navy-deep/70 to-navy/10" />
          <Eyebrow light>For Exhibitors</Eyebrow>
          <h2 className="h-section mt-2 !text-white">Enquire for <span className="accent">a Stall</span></h2>
          <p className="mt-3 text-white/90">Every stall includes an Octanorm structure, one table, two chairs, a power point and two exhibitor passes.</p>
          <p className="mt-3 font-[family-name:var(--font-head)] text-4xl font-bold">{formatInr(40000)} <span className="text-base font-semibold text-white/80">Basic · incl. GST</span></p>
          <ul className="mt-3 flex flex-wrap gap-2 text-xs font-bold">
            <li className="rounded-full bg-yellow px-3 py-1 text-navy-deep">Reserve with {formatInr(20000)}</li><li className="rounded-full border border-white/50 px-3 py-1">{ev.dateLabel}</li><li className="rounded-full border border-white/50 px-3 py-1">{ev.venue.name}</li>
          </ul>
          <div className="mt-5 flex flex-wrap gap-3 text-sm font-semibold">
            <TrackedLink href={`tel:${ev.contact.phoneE164}`} event="phone_clicked" placement="exhibitor_form" className="inline-flex items-center gap-2 hover:underline"><Phone size={16} aria-hidden />{ev.contact.phoneDisplay} · {ev.contact.person}</TrackedLink>
          </div>
        </div>
        <div className="card border-t-4 border-t-yellow p-5 md:p-8">
          <h3 className="text-3xl">Exhibitor stall enquiry</h3>
          <p className="mb-5 mt-1 text-sm text-ink-2">Share your details and the organiser&rsquo;s team will call you back with availability.</p>
          <ExhibitorLeadForm eventId={ev.id} defaultStall={defaultStall} defaultPackage={defaultPackage} />
        </div>
      </div>
    </section>
  );
}

/** Sections 2–17 of the exhibitor landing page; the hero is supplied by the page. */
export function ExhibitorLanding({ ev }: { ev: EventEdition }) {
  const steps = [
    ["Enquire", "Send the form, call or WhatsApp. The team confirms availability."],
    ["Reserve", `Pay the ${formatInr(20000)} booking amount to confirm your booking.`],
    ["Complete", `Pay the balance by ${ev.balanceDeadlineLabel}. Your final stall position is allocated on full payment.`],
    ["Exhibit", `Set up and meet families on ${ev.dateLabel}.`],
  ];
  return (
    <>
      <StatsBand note="The family figure is the organiser's registration target, not confirmed attendance. 50 is the total number of stalls, not confirmed exhibitors."
        stats={[{ value: ev.familyRegistrationTarget, label: "Family registration target" }, { value: String(ev.totalStalls), label: "Total exhibition stalls" }, { value: "2 days", label: ev.daysLabel }, { value: formatInr(40000), label: "Stalls from, incl. GST" }]} />

      <section className="section">
        <div className="container-site">
          <SectionHeading center eyebrow="Why Participate" title="Why Schools" accent="Should Exhibit" />
          <div className="mt-10 grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
            <Reveal className="relative min-h-[320px] overflow-hidden rounded-[var(--radius-card)] shadow-[var(--shadow-lg)]"><Photo name="counselling" sizes="(min-width:1024px) 40vw, 100vw" /></Reveal>
            <Reveal delay={80} className="card border-dashed p-5 md:p-7">
              <ol className="grid gap-x-8 sm:grid-cols-2">
                {exhibitorBenefits.map((b, i) => (
                  <li key={b.title} className="flex gap-4 border-b border-line py-4">
                    <span className="font-[family-name:var(--font-head)] text-[1.7rem] font-bold leading-none text-royal" aria-hidden>0{i + 1}</span>
                    <div><h3 className="text-[1.3rem] leading-tight">{b.title}</h3><p className="mt-1 text-sm text-ink-2">{b.text}</p></div>
                  </li>
                ))}
              </ol>
              <div className="mt-5 flex flex-wrap items-center gap-4"><ButtonLink href="#enquire">Enquire for a Stall</ButtonLink><p className="text-sm text-ink-2">{formatInr(40000)} Basic · {formatInr(45000)} Corner, GST included</p></div>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="on-dark section text-white" style={{ background: "var(--grad-footer)" }}>
        <div className="container-site grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
          <SectionHeading light eyebrow="Who Should Exhibit" title="Built for Every Kind of" accent="Institution" lead="If families in and around Agra are part of your admission plans for 2027–28, this floor is for you." />
          <CheckList light columns={2} items={["Day schools", "Boarding schools", "Play schools and preschools", "Student hostels", "School groups and new campuses", "Education brands (as sponsors)"]} />
        </div>
      </section>

      <section className="section"><div className="container-site"><FootfallPlan /></div></section>

      <Passport more={false} />
      <section className="-mt-10 pb-[var(--section)]">
        <div className="container-site"><p className="card mx-auto max-w-3xl border-l-4 border-l-royal p-5 text-[0.95rem]"><strong className="text-navy">The School Passport advantage.</strong> Families collect a stamp at each stall they visit, and five stamps enter them into the lucky draw. It gives parents a reason to walk the whole floor rather than only the stalls nearest the entrance. It encourages visits; it cannot guarantee a set number for any one stall.</p></div>
      </section>

      <section className="section section-tint">
        <div className="container-site">
          <SectionHeading center eyebrow="Stall Cost · Exhibitor Participation" title="Two Packages," accent="GST Included" />
          <div className="mt-9"><StallPackages ev={ev} /></div>
          <div className="mt-8"><StallInclusions ev={ev} /></div>
        </div>
      </section>

      <section className="section" id="floor-plan">
        <div className="container-site">
          <SectionHeading eyebrow="Layout Plan" title="Interactive" accent="Floor Plan" lead="An indicative layout of the 50 stalls, zones, stage and Kids Carnival exit. Final positions are confirmed by the organiser." />
          <div className="mt-8"><FloorPlan eventId={ev.id} stalls={stallLayouts[ev.id] ?? []} packages={ev.stallPackages} enquireHref={eventPath(ev, "book-stall")} approved={ev.floorPlanApproved} /></div>
        </div>
      </section>

      <Networking />
      <Awards />

      <section className="section section-tint" id="booking">
        <div className="container-site">
          <SectionHeading center eyebrow="Booking Procedure" title="From Enquiry to" accent="Exhibition Day" />
          <ol className="mt-10 grid gap-4 md:grid-cols-4">
            {steps.map(([t, d], i) => (
              <Reveal as="li" key={t} delay={i * 60} className="card relative p-5 pt-8">
                <span className="absolute -top-4 left-5 grid h-9 w-9 place-items-center rounded-full bg-navy font-[family-name:var(--font-head)] text-lg font-bold text-yellow">{i + 1}</span>
                <h3 className="text-2xl">{t}</h3><p className="mt-1.5 text-sm text-ink-2">{d}</p>
              </Reveal>
            ))}
          </ol>
          <div className="card mx-auto mt-8 max-w-4xl p-6">
            <h3 className="font-[family-name:var(--font-head)] text-sm font-bold uppercase tracking-[0.16em] text-ink-2">Booking policy</h3>
            <ul className="mt-3 space-y-2">{ev.bookingPolicy.map((x) => <li key={x} className="flex gap-3 text-[0.95rem]"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-magenta" aria-hidden />{x}</li>)}</ul>
          </div>
        </div>
      </section>

      <section className="section" id="brochure">
        <div className="container-site grid gap-4 md:grid-cols-3">
          <div className="card p-6">
            <Download className="text-royal" aria-hidden />
            <h3 className="mt-3 text-2xl">Official Exhibitor Brochure</h3>
            {ev.brochureUrl ? (<><p className="mt-1 text-sm text-ink-2">PDF · full stall details and floor plan.</p><TrackedLink href={ev.brochureUrl} event="brochure_downloaded" placement="exhibitor_page" className="btn btn-primary btn-sm mt-4" download>Download Brochure</TrackedLink></>)
              : (<><p className="mt-1 text-sm text-ink-2">Ask for the PDF and we will send it to you on WhatsApp.</p><TrackedLink href={whatsappLink("Hello, please send me the exhibitor brochure for the Smart Mega School Admission Expo 2027, Agra.", ev.contact.whatsapp)} event="brochure_downloaded" placement="exhibitor_page_request" className="btn btn-primary btn-sm mt-4">Request Brochure on WhatsApp</TrackedLink></>)}
          </div>
          <div className="card p-6"><MessageCircle className="text-success" aria-hidden /><h3 className="mt-3 text-2xl">WhatsApp Assistance</h3><p className="mt-1 text-sm text-ink-2">Questions about stalls, branding or payment? Message {ev.contact.person}.</p><TrackedLink href={whatsappLink(WA_STALL, ev.contact.whatsapp)} event="whatsapp_clicked" placement="exhibitor_page" className="btn btn-outline btn-sm mt-4">Enquire on WhatsApp</TrackedLink></div>
          <div className="card p-6"><Phone className="text-royal" aria-hidden /><h3 className="mt-3 text-2xl">Speak to the Organiser</h3><p className="mt-1 text-sm text-ink-2">{ev.contact.person}, Smart Vision – Event &amp; Promotions.</p><TrackedLink href={`tel:${ev.contact.phoneE164}`} event="phone_clicked" placement="exhibitor_page" className="btn btn-outline btn-sm mt-4">{ev.contact.phoneDisplay}</TrackedLink></div>
        </div>
      </section>

      <section className="section bg-geo pt-0">
        <div className="container-site"><SectionHeading center eyebrow="Exhibitor FAQs" title="Before You" accent="Enquire" /><div className="mx-auto mt-9 max-w-5xl"><FaqList items={faqs.filter((f) => f.group === "schools" || f.group === "general")} /></div></div>
      </section>

      <ExhibitorLeadSection ev={ev} />
    </>
  );
}

export function SponsorshipLanding({ ev, cityName }: { ev: EventEdition; cityName: string }) {
  return (
    <>
      <section className="section">
        <div className="container-site grid items-center gap-10 lg:grid-cols-2">
          <Reveal className="relative aspect-[16/10] overflow-hidden rounded-[var(--radius-lg)] shadow-[var(--shadow-lg)]"><Photo name="sponsorship" /></Reveal>
          <Reveal delay={80}>
            <SectionHeading eyebrow="Why Partner" title="Two Audiences," accent="One Room" />
            <p className="mt-4 text-ink-2">The exhibition brings together families making schooling decisions and the school owners and principals who serve them. For an education brand that is two audiences in one weekend: the people who use your product, and the people who buy it.</p>
            <div className="mt-5"><CheckList columns={1} items={["A dedicated sponsor zone on the exhibition floor", "School leaders at the Principals' Networking Lunch", "Families visiting across both days, with a free Kids Carnival"]} /></div>
            <p className="mt-4 text-sm text-ink-2">The {cityName} edition targets {ev.familyRegistrationTarget} family registrations. This is a target, not guaranteed footfall.</p>
          </Reveal>
        </div>
      </section>
      <section className="on-dark section bg-royal text-white">
        <div className="container-site">
          <SectionHeading light center eyebrow="Who We Work With" title="Brands That Belong" accent="in Education" />
          <ol className="mx-auto mt-9 grid max-w-5xl gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
            {sponsorAudiences.map((s, i) => <li key={s} className="flex items-center gap-3 border-b border-white/30 py-3 font-semibold"><span className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-white/70 text-[0.7rem] font-bold" aria-hidden>{String(i + 1).padStart(2, "0")}</span>{s}</li>)}
          </ol>
        </div>
      </section>
      <section className="section section-tint">
        <div className="container-site">
          <SectionHeading center eyebrow="Sponsorship Options" title="Packages" accent="On Request" lead="Sponsorship packages and pricing are shared directly by the organiser. Tell us what you want to achieve and we will send the options available for your chosen edition." />
          {ev.sponsorshipPackages.length > 0 && (
            <ul className="mt-9 grid gap-4 md:grid-cols-3">{ev.sponsorshipPackages.map((p) => <li key={p.id} className="card p-6"><h3 className="text-2xl">{p.name}</h3>{p.priceInr && <p className="font-[family-name:var(--font-head)] text-3xl font-bold text-royal">{formatInr(p.priceInr)}</p>}<div className="mt-3"><CheckList columns={1} items={p.benefits} /></div></li>)}</ul>
          )}
        </div>
      </section>
      <section className="section bg-tint" id="enquire">
        <div className="container-site grid gap-8 lg:grid-cols-[0.85fr_1.15fr]">
          <div className="on-dark relative isolate flex min-h-[320px] flex-col justify-end overflow-hidden rounded-[var(--radius-lg)] p-7 text-white shadow-[var(--shadow-lg)]" style={{ background: "var(--grad-footer)" }}>
            <Eyebrow light>For Sponsors &amp; Partners</Eyebrow>
            <h2 className="h-section mt-2 !text-white">Become a <span className="accent">Sponsorship Partner</span></h2>
            <p className="mt-3 text-white/90">Share a few details and the organiser will contact you to discuss the right presence for your brand.</p>
            <TrackedLink href={`tel:${ev.contact.phoneE164}`} event="phone_clicked" placement="sponsor_form" className="mt-5 inline-flex items-center gap-2 font-semibold hover:underline"><Phone size={16} aria-hidden />{ev.contact.phoneDisplay} · {ev.contact.person}</TrackedLink>
          </div>
          <div className="card border-t-4 border-t-yellow p-5 md:p-8"><h3 className="mb-5 text-3xl">Sponsorship enquiry</h3><SponsorForm defaultCity={cityName} /></div>
        </div>
      </section>
    </>
  );
}
