import { notFound } from "next/navigation";
import { cities, events, getCity, getEvent } from "@/data/events";

export type EventParams = { params: Promise<{ city: string; edition: string }> };
export const eventStaticParams = () => events.map((e) => ({ city: e.citySlug, edition: e.edition }));
export async function loadEvent({ params }: EventParams) {
  const { city, edition } = await params;
  const ev = getEvent(city, edition);
  const c = getCity(city);
  if (!ev || !c) notFound();
  return { ev, city: c };
}
export const cityName = (slug: string) => cities.find((c) => c.slug === slug)?.name ?? slug;
