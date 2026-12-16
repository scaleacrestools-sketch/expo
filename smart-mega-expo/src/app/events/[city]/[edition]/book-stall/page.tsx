import type { Metadata } from "next";
import { eventPath } from "@/data/events";
import { ButtonLink, JsonLd, PageHero, SectionHeading } from "@/components/ui";
import { EventSubnav } from "@/components/EventParts";
import { ExhibitorLeadSection } from "@/components/Landings";
import { StallInclusions, StallPackages } from "@/components/sections";
import { breadcrumbLd, pageMeta } from "@/lib/seo";
import { eventStaticParams, loadEvent, type EventParams } from "@/lib/event-route";

export const generateStaticParams = eventStaticParams;
export async function generateMetadata(p: EventParams): Promise<Metadata> {
  const { ev, city } = await loadEvent(p);
  return pageMeta(`School Exhibition Stall Booking – ${city.name} ${ev.edition}`, `Book a Basic (₹33,898 + 18% GST, total ₹40,000), Premium (total ₹45,000) or Double (total ₹80,000) stall at Smart Mega School Admission Expo ${city.name}. Hold your stall with a ₹5,000 token.`, eventPath(ev, "book-stall"));
}
export default async function Page(p: EventParams & { searchParams: Promise<{ stall?: string; package?: string }> }) {
  const { ev, city } = await loadEvent(p);
  const q = await p.searchParams;
  const stall = Number(q.stall);
  return (
    <>
      <EventSubnav ev={ev} cityName={city.name} />
      <PageHero eyebrow={`${city.name} ${ev.edition} · Stall Booking`} title="Book Your" accent="School Stall" lead={`Pay ₹5,000 as token money and your stall is held for 7 days. Every payment must be complete by ${ev.balanceDeadlineLabel}; stall numbers are allotted on full payment, first come, first served.`} image="exhibitorStall" crumbs={[{ label: "Our Exhibitions", href: "/events" }, { label: `${city.name} ${ev.edition}`, href: eventPath(ev) }, { label: "Book a Stall" }]}>
        <ButtonLink href={eventPath(ev, "floor-plan")} variant="glass">View Floor Plan</ButtonLink>
      </PageHero>
      <ExhibitorLeadSection ev={ev} defaultStall={Number.isInteger(stall) && stall >= 1 && stall <= ev.totalStalls ? stall : undefined} defaultPackage={q.package === "corner" || q.package === "basic" || q.package === "double" || q.package === "custom" ? q.package : undefined} />
      <section className="section">
        <div className="container-site">
          <SectionHeading center eyebrow="Stall Packages" title="What You" accent="Are Booking" />
          <div className="mt-9"><StallPackages ev={ev} /></div>
          <div className="mt-8"><StallInclusions ev={ev} /></div>
          <div className="card mx-auto mt-8 max-w-4xl p-6">
            <h3 className="font-[family-name:var(--font-head)] text-sm font-bold uppercase tracking-[0.16em] text-ink-2">Booking policy</h3>
            <ul className="mt-3 space-y-2">{ev.bookingPolicy.map((x) => <li key={x} className="flex gap-3 text-[0.95rem]"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-magenta" aria-hidden />{x}</li>)}</ul>
            <p className="mt-4 text-sm text-ink-2">Online payment is not enabled on this website. Pay by bank transfer or UPI to the organiser&rsquo;s account only, using the details in the exhibitor brochure or from the organiser. See the <a href="/cancellation-policy" className="underline">cancellation policy</a>.</p>
          </div>
        </div>
      </section>
      <JsonLd data={breadcrumbLd([{ label: `${city.name} ${ev.edition}`, href: eventPath(ev) }, { label: "Book a Stall", href: eventPath(ev, "book-stall") }])} />
    </>
  );
}
