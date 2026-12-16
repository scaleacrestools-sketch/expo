import { Download, MessageCircle, Phone } from "lucide-react";
import type { EventEdition } from "@/lib/types";
import { eventPath, formatInr, stallLayouts } from "@/data/events";
import { exhibitorBenefits, whoShouldExhibit, faqs, sponsorAudiences } from "@/data/content";
import { whatsappLink } from "@/data/site";
import { ButtonLink, CheckList, Eyebrow, Photo, SectionHeading } from "./ui";
import { Reveal } from "./Reveal";
import { FloorPlan } from "./FloorPlan";
import { TrackedLink } from "./TrackedLink";
import { ExhibitorLeadForm } from "./forms/ExhibitorLeadForm";
import { SponsorForm } from "./forms/SponsorForm";
import { Awards, FaqList, FootfallPlan, Passport, StallInclusions, StallPackages, StatsBand } from "./sections";

const WA_STALL = "Hello, I would like to enquire about booking a stall at the Smart Mega School Admission Expo 2027, Agra.";

export function ExhibitorLeadSection({ ev, defaultStall, defaultPackage }: { ev: EventEdition; defaultStall?: number; defaultPackage?: "basic" | "corner" | "double" | "custom" }) {
  return (
    <section className="vr" id="enquire">
      <div className="container-site vr-grid">
        <div className="vr-intro max-md:!min-h-[280px]">
          <Photo name="exhibitorStall" sizes="(min-width:960px) 50vw, 100vw" className="object-[40%_35%]" />
          <div className="vr-copy">
            <Eyebrow light>For Schools</Eyebrow>
            <h2 className="vr-title">School Exhibitor Booking Form</h2>
            <p className="max-w-[34rem] text-white/95">Every stall includes a 2 m × 2 m Octanorm structure, a fascia name board with your school name, 1 table, 4 chairs, 2 spotlights and a power socket.</p>
            <p className="mt-3 flex items-baseline gap-2.5"><b className="font-[family-name:var(--font-head)] text-[clamp(1.8rem,1.5rem+1.2vw,2.4rem)] leading-none">{formatInr(33898)}</b><span className="text-[0.9rem] text-white/90">+ 18% GST · Total {formatInr(40000)} · Basic Stall</span></p>
            <ul className="mt-4 flex flex-wrap gap-1.5">
              <li className="chip chip-hl">Hold with a {formatInr(ev.tokenAmountInr)} token</li><li className="chip">{ev.dateLabel}</li><li className="chip">{ev.venue.name}</li>
            </ul>
            <TrackedLink href={`tel:${ev.contact.phoneE164}`} event="phone_clicked" placement="exhibitor_form" className="mt-4 inline-flex items-center gap-2 text-[0.95rem] font-semibold hover:text-[#ffc3a3]"><Phone size={16} aria-hidden />{ev.contact.phoneDisplay} · {ev.contact.person}</TrackedLink>
          </div>
        </div>
        <div className="form-card">
          <h3 className="text-[1.6rem]">School Exhibitor Booking Form</h3>
          <p className="mb-4 mt-0.5 text-[0.9375rem] text-ink-2">Share your details and the organiser&rsquo;s team will call you back with availability.</p>
          <ExhibitorLeadForm eventId={ev.id} defaultStall={defaultStall} defaultPackage={defaultPackage} />
        </div>
      </div>
    </section>
  );
}

/** Sections 2–17 of the exhibitor landing page; the hero is supplied by the page. */
export function ExhibitorLanding({ ev }: { ev: EventEdition }) {
  const steps = [
    ["Fill the booking form", "Fill out the form on this website to book your stall."],
    [`Pay ${formatInr(ev.tokenAmountInr)} as token money`, "Your stall is held for 7 days once the token amount is received."],
    ["Pay the balance within 7 days", `Or pay the full amount at booking. Every payment must be complete by ${ev.balanceDeadlineLabel}.`],
    ["Get your stall number and exhibitor kit", "Stall numbers are allotted on full payment, first come, first served."],
  ];
  return (
    <>
      <StatsBand note="The family figure is the organiser's approximate registration target across the two days, not confirmed attendance. 50 is the total number of stalls, not confirmed exhibitors."
        stats={[{ value: ev.familyRegistrationTarget, label: "Registered families target" }, { value: String(ev.totalStalls), label: "Total exhibition stalls" }, { value: "2 days", label: ev.daysLabel }, { value: formatInr(33898), label: "Stalls from, + 18% GST (total ₹40,000)" }]} />

      <section className="section section-tint">
        <div className="container-site">
          <Reveal className="mb-[clamp(1.6rem,1.3rem+1.2vw,2.4rem)]"><SectionHeading center eyebrow="Why Participate" title="Why Schools" accent="Should Exhibit" /></Reveal>
          <div className="grid gap-6 min-[1000px]:grid-cols-[0.85fr_1.15fr]">
            <div className="photo min-h-[300px] shadow-[var(--shadow-lg)] max-[559px]:aspect-[16/10] max-[559px]:min-h-0"><Photo name="counselling" sizes="(min-width:1000px) 40vw, 100vw" /></div>
            <div className="dash-box">
              <ol className="reasons">
                {exhibitorBenefits.map((b) => <Reveal as="li" key={b.title}><b>{b.title}</b><span>{b.text}</span></Reveal>)}
              </ol>
              <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2"><ButtonLink href="#enquire">Enquire for a Stall</ButtonLink><p className="note">Basic {formatInr(33898)} + 18% GST (total {formatInr(40000)}) · Premium {formatInr(38136)} + 18% GST (total {formatInr(45000)})</p></div>
            </div>
          </div>
        </div>
      </section>

      <section className="opp">
        <div className="opp-col">
          <Photo name="daySchool" sizes="(min-width:1000px) 50vw, 100vw" className="-z-10" />
          <Eyebrow light>Who Should Exhibit</Eyebrow>
          <h2 className="mt-2">Built for Every Kind <span>of Institution.</span></h2>
          <p className="mt-3 max-w-[30rem] text-white/95">If families in and around Agra are part of your admission plans for 2027–28, this floor is for you.</p>
          <div className="mt-5 flex flex-wrap gap-2.5"><ButtonLink href="#enquire">Enquire for a Stall</ButtonLink><ButtonLink href="#packages" variant="glass">Stall Pricing</ButtonLink></div>
        </div>
        <div className="opp-col">
          <Photo name="boardingSchool" sizes="(min-width:1000px) 50vw, 100vw" className="-z-10" />
          <ul className="cats">
            {["Day schools", "Boarding schools", "Play schools and preschools", "Student hostels", "School groups and new campuses", "Education brands (as sponsors)"].map((c, i) => <Reveal as="li" key={c} className="cat"><i aria-hidden>{String(i + 1).padStart(2, "0")}</i>{c}</Reveal>)}
          </ul>
        </div>
      </section>

      <section className="section"><div className="container-site"><FootfallPlan /></div></section>

      <Passport more={false} />
      <section className="-mt-10 pb-[var(--section)]">
        <div className="container-site"><p className="trust mx-auto max-w-3xl text-[0.95rem]"><strong className="text-indigo">The School Passport advantage.</strong> Families collect a stamp at each stall they visit, and five stamps enter them into the lucky draw. It gives parents a reason to walk the whole floor rather than only the stalls nearest the entrance. It encourages visits; it cannot guarantee a set number for any one stall.</p></div>
      </section>

      <section className="section section-tint">
        <div className="container-site">
          <Reveal className="mb-[clamp(1.6rem,1.3rem+1.2vw,2.4rem)]"><SectionHeading center eyebrow="Stall Cost · Exhibitor Participation" title="Two Packages," accent="GST Included" /></Reveal>
          <div><StallPackages ev={ev} /></div>
          <div className="mt-8"><StallInclusions ev={ev} /></div>
        </div>
      </section>

      <section className="section" id="who-should-exhibit">
        <div className="container-site">
          <Reveal className="mb-[clamp(1.6rem,1.3rem+1.2vw,2.4rem)]"><SectionHeading center eyebrow="Exhibitor Categories" title="Who Should" accent="Exhibit?" /></Reveal>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {whoShouldExhibit.map((w) => <Reveal as="li" key={w.title} className="icard"><h3 className="!mt-0">{w.title}</h3><p>{w.text}</p></Reveal>)}
          </ul>
          <p className="trust mx-auto mt-6 max-w-3xl text-center text-[0.9rem]"><b className="text-indigo">Perfect timing.</b> Most parents choose a school for the new session between January and March. The expo opens that window.</p>
        </div>
      </section>

      <section className="section" id="floor-plan">
        <div className="container-site">
          <SectionHeading eyebrow="Layout Plan" title="Interactive" accent="Floor Plan" lead="Basic and Premium stalls of 2 m × 2 m, the stage and common meeting area, the gaming zone and the registration desk. Stall numbers are allotted on full payment, first come, first served." />
          <div className="mt-8"><FloorPlan eventId={ev.id} stalls={stallLayouts[ev.id] ?? []} packages={ev.stallPackages} enquireHref={eventPath(ev, "book-stall")} approved={ev.floorPlanApproved} /></div>
        </div>
      </section>

      <Awards />

      <section className="section section-tint" id="booking">
        <div className="container-site">
          <SectionHeading center eyebrow="Book Your Stall" title="4 Simple" accent="Steps" />
          <ol className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map(([t, d], i) => (
              <Reveal as="li" key={t} className="icard">
                <span aria-hidden className="grid h-12 w-12 place-items-center rounded-[14px] font-[family-name:var(--font-head)] text-[1.4rem] font-bold text-plum" style={{ background: "linear-gradient(135deg,#fdf0e8,#f6e8f1)" }}>{i + 1}</span>
                <h3>{t}</h3><p>{d}</p>
              </Reveal>
            ))}
          </ol>
          <div className="dash-box mx-auto mt-8 max-w-4xl !p-6">
            <h3 className="font-[family-name:var(--font-head)] text-[1rem] font-bold uppercase tracking-[0.12em] text-indigo">Booking policy</h3>
            <ul className="dots mt-3 grid gap-2">{ev.bookingPolicy.map((x) => <li key={x}>{x}</li>)}</ul>
          </div>
        </div>
      </section>

      <section className="section" id="brochure">
        <div className="container-site grid gap-3 md:grid-cols-3">
          {ev.brochureUrl
            ? <TrackedLink href={ev.brochureUrl} event="brochure_downloaded" placement="exhibitor_page" className="action" download><i><Download size={20} aria-hidden /></i><span><b>Official Exhibitor Brochure</b><small>PDF · full stall details and floor plan.</small></span></TrackedLink>
            : <TrackedLink href={whatsappLink("Hello, please send me the exhibitor brochure for the Smart Mega School Admission Expo 2027, Agra.", ev.contact.whatsapp)} event="brochure_downloaded" placement="exhibitor_page_request" className="action"><i><Download size={20} aria-hidden /></i><span><b>Request the Exhibitor Brochure</b><small>Ask for the PDF and we will send it on WhatsApp.</small></span></TrackedLink>}
          <TrackedLink href={whatsappLink(WA_STALL, ev.contact.whatsapp)} event="whatsapp_clicked" placement="exhibitor_page" className="action"><i><MessageCircle size={20} aria-hidden /></i><span><b>WhatsApp Assistance</b><small>Stalls, branding or payment? Message {ev.contact.person}.</small></span></TrackedLink>
          <TrackedLink href={`tel:${ev.contact.phoneE164}`} event="phone_clicked" placement="exhibitor_page" className="action"><i><Phone size={20} aria-hidden /></i><span><b>Speak to the Organiser</b><small>{ev.contact.person} · {ev.contact.phoneDisplay}</small></span></TrackedLink>
        </div>
      </section>

      <section className="section bg-geo fade-edges">
        <div className="container-site"><SectionHeading center eyebrow="Exhibitor FAQs" title="Before You" accent="Enquire" /><div className="mt-8"><FaqList items={faqs.filter((f) => f.group === "schools" || f.group === "general")} /></div></div>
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
          <Reveal className="frame"><div className="photo aspect-[4/3]"><Photo name="sponsorship" /></div><div className="badge"><b>2</b><span>audiences,<br />one room</span></div></Reveal>
          <Reveal>
            <SectionHeading eyebrow="Why Partner" title="Two Audiences," accent="One Room" />
            <p className="lede mt-3">The exhibition brings together families making schooling decisions and the school owners and principals who serve them. For an education brand that is two audiences in one weekend: the people who use your product, and the people who buy it.</p>
            <div className="mt-5"><CheckList columns={1} items={["School owners and principals exhibiting in the same hall", "Families visiting across both days, with a free Kids Carnival", "A stage and common meeting area on the exhibition floor"]} /></div>
            <p className="mt-4 text-sm text-ink-2">The {cityName} edition targets approximately {ev.familyRegistrationTarget} registered families. This is a target, not guaranteed footfall.</p>
          </Reveal>
        </div>
      </section>
      <section className="on-dark relative py-[var(--section)] text-white" style={{ background: "linear-gradient(160deg, var(--color-plum) 0%, var(--color-violet) 100%)" }}>
        <span aria-hidden className="gold-hair absolute inset-x-0 top-0 block" />
        <div className="container-site">
          <SectionHeading light center eyebrow="Who We Work With" title="Brands That Belong" accent="in Education" />
          <ul className="mx-auto mt-8 grid max-w-5xl grid-cols-2 gap-2 md:grid-cols-3">
            {sponsorAudiences.map((s, i) => <li key={s} className="flex items-center gap-2.5 rounded-[10px] bg-white/[0.08] px-3 py-2.5 text-[0.9375rem] font-semibold leading-tight shadow-[inset_0_0_0_1px_rgba(255,255,255,.16)] max-md:items-start max-md:text-[0.8rem]"><b aria-hidden className="grid h-7 w-7 shrink-0 place-items-center rounded-full font-[family-name:var(--font-head)] text-[0.8rem] text-gold-lt shadow-[inset_0_0_0_1px_#e8d49c]">{String(i + 1).padStart(2, "0")}</b>{s}</li>)}
          </ul>
        </div>
      </section>
      <section className="section section-tint">
        <div className="container-site">
          <SectionHeading center eyebrow="Sponsorship Options" title="Packages" accent="On Request" lead="Sponsorship packages and pricing are shared directly by the organiser. Tell us what you want to achieve and we will send the options available for your chosen edition." />
          {ev.sponsorshipPackages.length > 0 && (
            <ul className="mt-9 grid gap-4 md:grid-cols-3">{ev.sponsorshipPackages.map((p) => <li key={p.id} className="card p-6"><h3 className="text-2xl">{p.name}</h3>{p.priceInr && <p className="font-[family-name:var(--font-head)] text-3xl font-bold text-plum">{formatInr(p.priceInr)}</p>}<div className="mt-3"><CheckList columns={1} items={p.benefits} /></div></li>)}</ul>
          )}
        </div>
      </section>
      <section className="vr" id="enquire">
        <div className="container-site vr-grid">
          <div className="vr-intro max-md:!min-h-[260px]">
            <Photo name="networking" sizes="(min-width:960px) 50vw, 100vw" />
            <div className="vr-copy">
              <Eyebrow light>For Sponsors &amp; Partners</Eyebrow>
              <h2 className="vr-title">Become a Sponsorship Partner</h2>
              <p className="max-w-[34rem] text-white/95">Share a few details and the organiser will contact you to discuss the right presence for your brand.</p>
              <ul className="mt-4 flex flex-wrap gap-1.5"><li className="chip chip-hl">Options on request</li><li className="chip">{ev.dateLabel}</li><li className="chip">{cityName}</li></ul>
              <TrackedLink href={`tel:${ev.contact.phoneE164}`} event="phone_clicked" placement="sponsor_form" className="mt-4 inline-flex items-center gap-2 text-[0.95rem] font-semibold hover:text-[#ffc3a3]"><Phone size={16} aria-hidden />{ev.contact.phoneDisplay} · {ev.contact.person}</TrackedLink>
            </div>
          </div>
          <div className="form-card"><h3 className="mb-4 text-[1.6rem]">Sponsorship Enquiry</h3><SponsorForm defaultCity={cityName} /></div>
        </div>
      </section>
    </>
  );
}
