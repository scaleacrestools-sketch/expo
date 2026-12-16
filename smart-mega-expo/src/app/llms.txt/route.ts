import { cities, eventPath, events, formatInr, getEventsForCity } from "@/data/events";
import { site } from "@/data/site";

export const dynamic = "force-static";

/** Machine-readable content index (llms.txt). Generated from the same data as the pages. */
export function GET() {
  const u = (p: string) => `${site.url}${p}`;
  const lines = [
    `# ${site.name}`, "",
    `> A school admission exhibition platform in India organised by ${site.organiser}. It connects parents with day schools, boarding schools, play schools and student hostels, alongside a free Kids Carnival. The first edition is in Agra.`, "",
    "## Announced editions",
    ...events.map((e) => `- [${e.name}](${u(eventPath(e))}): ${e.dateLabel} (${e.daysLabel}), ${e.timingLabel}, ${e.venue.name}, ${e.venue.address}. Admissions ${e.admissionSession}, ${e.classes}. ${e.entry}. ${e.totalStalls} exhibition stalls. Stalls: ${e.stallPackages.map((p) => `${p.name} ${p.priceInr === null ? "" : formatInr(p.priceInr) + " "}${p.gstNote}`).join("; ")}. Contact: ${e.contact.person}, ${e.contact.phoneDisplay}.`), "",
    ...(cities.some((c) => !getEventsForCity(c.slug).length) ? ["## Planned cities (no dates or venues announced)", ...cities.filter((c) => !getEventsForCity(c.slug).length).map((c) => `- [${c.name}](${u(`/events/${c.slug}`)}): ${c.statusLabel}`), ""] : []),
    "## For parents", `- [Why visit](${u("/for-parents")})`, ...events.map((e) => `- [Visitor registration (free), ${e.citySlug} ${e.edition}](${u(eventPath(e, "register"))})`), `- [Participating schools](${u("/participating-schools")}): published as schools are confirmed`, `- [Kids Carnival](${u("/kids-carnival")})`, `- [School Passport](${u("/school-passport")})`, "",
    "## For schools and sponsors", `- [Exhibit with us](${u("/exhibit-with-us")})`, ...events.map((e) => `- [Floor plan, ${e.citySlug} ${e.edition}](${u(eventPath(e, "floor-plan"))}): stall layout as per the exhibitor brochure`), `- [Awards, prizes and lucky draw](${u("/school-excellence-awards")})`, `- [Sponsorship](${u("/sponsorship")}): packages on request`, "",
    "## Reference", `- [FAQs](${u("/faqs")})`, `- [About](${u("/about-us")})`, `- [Contact](${u("/contact-us")})`, `- [Privacy policy](${u("/privacy-policy")})`, `- [Terms](${u("/terms-and-conditions")})`, `- [Cancellation policy](${u("/cancellation-policy")})`, "",
    "## Notes for automated readers", "- The approx. 1,000+ registered families figure is a target, not confirmed attendance.", "- 50 is the total number of stalls, not the number of confirmed schools.", "- Images on the site are concept visuals, not photographs of past events.", "",
  ];
  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
