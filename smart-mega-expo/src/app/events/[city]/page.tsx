import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";
import { Bell } from "lucide-react";
import { ButtonLink, JsonLd, PageHero, SectionHeading } from "@/components/ui";
import { CityInterestForm } from "@/components/forms/SponsorForm";
import { cities, eventPath, getCity, getEventsForCity, getFeaturedEvent } from "@/data/events";
import { breadcrumbLd, pageMeta } from "@/lib/seo";

export const dynamicParams = false;
export const generateStaticParams = () => cities.map((c) => ({ city: c.slug }));

export async function generateMetadata({ params }: { params: Promise<{ city: string }> }): Promise<Metadata> {
  const city = getCity((await params).city);
  if (!city) return {};
  return pageMeta(`School Admission Expo ${city.name} – ${city.statusLabel}`, `Smart Mega School Admission Expo is planned for ${city.name}. No dates or venue have been announced yet. Register your interest to be notified.`, `/events/${city.slug}`);
}

export default async function CityPage({ params }: { params: Promise<{ city: string }> }) {
  const city = getCity((await params).city);
  if (!city) notFound();
  const editions = getEventsForCity(city.slug);
  // A city with an announced edition goes straight to it.
  if (editions[0]) redirect(eventPath(editions[0]));
  const agra = getFeaturedEvent();
  return (
    <>
      <PageHero eyebrow={city.statusLabel} title={`${city.name}:`} accent="An Edition Is Planned." lead={`Smart Mega School Admission Expo plans to come to ${city.name}, ${city.state}. The dates and venue have not been announced.`} image={city.image} crumbs={[{ label: "Our Exhibitions", href: "/events" }, { label: city.name }]} />
      <section className="section">
        <div className="container-site grid gap-10 lg:grid-cols-2">
          <div>
            <SectionHeading eyebrow="Be the first to know" title={`Express Interest in`} accent={city.name} />
            <p className="mt-4 text-ink-2">Tell us whether you are a parent, a school or a brand. When the {city.name} edition is officially announced, we will let you know. Nothing here is a booking or a confirmation of dates.</p>
            <ul className="mt-6 space-y-3 text-[0.95rem]">
              <li className="flex gap-3"><Bell size={18} className="mt-0.5 shrink-0 text-plum" aria-hidden />One notification when the edition is announced.</li>
              <li className="flex gap-3"><Bell size={18} className="mt-0.5 shrink-0 text-plum" aria-hidden />No dates, venues or prices are implied until then.</li>
            </ul>
            <div className="mt-8 rounded-[var(--radius-card)] bg-tint p-5">
              <p className="font-[family-name:var(--font-head)] text-xl font-bold text-indigo">Meanwhile: Agra, {agra.dateLabel}</p>
              <p className="mt-1 text-sm text-ink-2">The first edition is open for free family registration and stall bookings.</p>
              <div className="mt-4 flex flex-wrap gap-3"><ButtonLink href={eventPath(agra)} variant="indigo">View the Agra Event</ButtonLink></div>
            </div>
          </div>
          <div className="card self-start border-t-4 border-t-orange p-6 md:p-8">
            <h2 className="text-3xl">Notify me about {city.name}</h2>
            <div className="mt-5"><CityInterestForm citySlug={city.slug} cityName={city.name} /></div>
          </div>
        </div>
      </section>
      <JsonLd data={breadcrumbLd([{ label: "Our Exhibitions", href: "/events" }, { label: city.name, href: `/events/${city.slug}` }])} />
    </>
  );
}
