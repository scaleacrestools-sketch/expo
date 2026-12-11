import { getEventById } from "@/data/events";
import { site } from "@/data/site";

const fmt = (iso: string) => new Date(iso).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");

/** .ics download for an announced edition. */
export async function GET(req: Request) {
  const ev = getEventById(new URL(req.url).searchParams.get("event") ?? "");
  if (!ev || ["planned", "coming-soon", "cancelled"].includes(ev.status)) return new Response("Not found", { status: 404 });
  const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Smart Vision//Smart Mega Expo//EN", "BEGIN:VEVENT", `UID:${ev.id}@smartmegaexpo`, `DTSTAMP:${fmt(new Date().toISOString())}`,
    `DTSTART:${fmt(ev.startsAt)}`, `DTEND:${fmt(ev.endsAt)}`, `SUMMARY:${ev.name}`, `LOCATION:${ev.venue.name}\\, ${ev.venue.address.replace(/,/g, "\\,")}`,
    `DESCRIPTION:${ev.timingLabel}. Free entry for visiting families. ${site.url}`, "END:VEVENT", "END:VCALENDAR"].join("\r\n");
  return new Response(ics, { headers: { "Content-Type": "text/calendar; charset=utf-8", "Content-Disposition": `attachment; filename="${ev.id}.ics"` } });
}
