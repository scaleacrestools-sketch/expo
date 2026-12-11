import Link from "next/link";
import { MessageCircle, Phone, School, Ticket, Handshake } from "lucide-react";
import { JsonLd, PageHero, SectionHeading } from "@/components/ui";
import { TrackedLink } from "@/components/TrackedLink";
import { eventPath, getFeaturedEvent } from "@/data/events";
import { site, whatsappLink } from "@/data/site";
import { breadcrumbLd, pageMeta } from "@/lib/seo";

export const metadata = pageMeta("Contact Us", "Contact Smart Vision – Event & Promotions about the Smart Mega School Admission Expo: visitor registration, stall booking and sponsorship. Call +91 70171 69216.", "/contact-us");

export default function Page() {
  const ev = getFeaturedEvent();
  return (
    <>
      <PageHero eyebrow="Contact Us" title="Talk to" accent="the Organiser" lead={`${site.organiser}. Speak with ${site.contact.person}.`} image="networking" crumbs={[{ label: "Contact Us" }]} />
      <section className="section">
        <div className="container-site grid gap-5 md:grid-cols-2">
          <div className="on-dark rounded-[var(--radius-lg)] p-7 text-white shadow-[var(--shadow-lg)]" style={{ background: "var(--grad-footer)" }}>
            <Phone className="text-yellow" aria-hidden /><h2 className="mt-3 text-3xl !text-white">Call us</h2><p className="mt-1 text-white/85">{site.contact.person}, for registration, stalls and sponsorship.</p>
            <TrackedLink href={`tel:${site.contact.phoneE164}`} event="phone_clicked" placement="contact_page" className="btn btn-primary btn-lg mt-5">{site.contact.phoneDisplay}</TrackedLink>
          </div>
          <div className="card p-7">
            <MessageCircle className="text-success" aria-hidden /><h2 className="mt-3 text-3xl">WhatsApp</h2><p className="mt-1 text-ink-2">Send a message and we will reply as soon as we can.</p>
            <TrackedLink href={whatsappLink("Hello, I have a question about the Smart Mega School Admission Expo.")} event="whatsapp_clicked" placement="contact_page" className="btn btn-navy btn-lg mt-5">Chat on WhatsApp</TrackedLink>
          </div>
        </div>
        <div className="container-site mt-14">
          <SectionHeading center eyebrow="Or go straight to" title="The Right" accent="Form" />
          <ul className="mt-8 grid gap-4 md:grid-cols-3">
            {[{ i: Ticket, t: "Parents", d: "Free family registration for the Agra edition.", h: eventPath(ev, "register"), c: "Register for Free" }, { i: School, t: "Schools", d: "Stall enquiries and bookings.", h: eventPath(ev, "book-stall"), c: "Enquire for a Stall" }, { i: Handshake, t: "Sponsors", d: "Partnership and sponsorship enquiries.", h: "/sponsorship#enquire", c: "Become a Partner" }].map((x) => (
              <li key={x.t} className="card p-6"><x.i className="text-royal" aria-hidden /><h3 className="mt-3 text-2xl">{x.t}</h3><p className="mt-1 text-sm text-ink-2">{x.d}</p><Link href={x.h} className="btn btn-outline btn-sm mt-4">{x.c}</Link></li>
            ))}
          </ul>
          <p className="mt-8 text-center text-sm text-ink-2">Agra edition venue: {ev.venue.name}, {ev.venue.address}. This is the event venue, not an office address.</p>
        </div>
      </section>
      <JsonLd data={breadcrumbLd([{ label: "Contact Us", href: "/contact-us" }])} />
    </>
  );
}
