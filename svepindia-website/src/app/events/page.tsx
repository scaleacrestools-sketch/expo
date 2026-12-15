import { pageMeta } from "@/lib/seo";
import { upcomingEvents, pastEvents } from "@/content/events";
import { ContactCta, PageHero, SectionIntro } from "@/components/ui";
import { EventCard, EventFeature } from "@/components/blocks";

export const revalidate = 3600;
export const metadata = pageMeta("Events", "Upcoming and past exhibitions and events organised by Smart Vision Event & Promotions, including the Smart Mega School Admission Expo in Agra and Smart Franchise Expo.", "/events");

export default function Events() {
  const upcoming = upcomingEvents();
  const past = pastEvents();
  return (
    <>
      <PageHero label="Events" title="Exhibitions and events we organise." lead="Our own properties bring exhibitors, visitors and sponsors together. Register, book a stall or ask about sponsorship." crumbs={[{ name: "Events", href: "/events" }]} mark="Live" />
      <section className="section" aria-labelledby="upcoming-title">
        <div className="container">
          <SectionIntro label="Upcoming" title="Coming up" id="upcoming-title" />
          {upcoming.length ? (
            <div style={{ display: "grid", gap: 24 }}>{upcoming.map((e) => <EventFeature key={e.slug} event={e} />)}</div>
          ) : (
            <p className="lead muted">No upcoming events are announced right now. Follow this page, or contact us to hear first about the next one.</p>
          )}
        </div>
      </section>
      {past.length > 0 && (
        <section className="section section--alt" aria-labelledby="past-title">
          <div className="container">
            <SectionIntro label="Past events" title="Previous editions" id="past-title" />
            <div>{past.map((e) => <EventCard key={e.slug} event={e} />)}</div>
          </div>
        </section>
      )}
      <ContactCta title={<>Want to exhibit or <span>sponsor?</span></>} text="Tell us about your brand or school and we will share stall and sponsorship options for upcoming events." />
    </>
  );
}
