import type { Metadata } from "next";
import { MessageCircle } from "lucide-react";
import { PageHero, PageShell, ReviewFlag, Section } from "@/components/page/PageShell";
import { developer, project } from "@/data/project";
import { img } from "@/scene/content";

export const metadata: Metadata = { title: "Project Specifications | Ellington 86 by SID Realtech" };
const brochure = `https://wa.me/919217959590?text=${encodeURIComponent("Hi SID Realtech, please share the Ellington 86 brochure.")}`;

const ROWS: [string, string, string][] = [
  ["Project", project.name, "Project page"],
  ["Developer (brand)", developer.name, "Project page"],
  ["Promoter", project.rera.promoter, "Haryana RERA"],
  ["Location", project.locationFull, "Project page"],
  ["Registered address", project.rera.registeredAddress, "Haryana RERA"],
  ["Architecture", project.architecture, "Project page"],
  ["Towers", String(project.towers), "Project page, RERA"],
  ["Storeys", String(project.floors), "Project page"],
  ["Residences", String(project.residences), "Project page, RERA"],
  ["Residences per floor", String(project.residencesPerFloor), "Project page"],
  ["Configurations", "3 BHK and 4 BHK", "Project page"],
  ["Construction technology", project.construction, "Project page"],
  ["Clubhouse", `${project.clubhouseSqFt} sq ft`, "Project page"],
  ["Wellness", project.wellness, "Project page"],
  ["Road frontages", "45 m and 24 m", "Project page"],
  ["Mumbai Expressway", "500 m", "Project page"],
  ["Price", `From ${project.priceFrom}`, "Project page"],
  ["RERA registration", `${project.rera.number}, approved ${project.rera.approvalDate}`, "Haryana RERA"],
];

export default function Specifications() {
  return (
    <PageShell path="/specifications">
      <PageHero image={img("tower-elevation")} eyebrow="Project specifications" title="Ellington 86 at a glance">
        Every figure below is taken from SID Realtech&apos;s published project page or the Haryana RERA registration, with its source.
      </PageHero>
      <Section eyebrow="Verified details" title="Project information">
        <div>
          <table className="tbl tbl-stack">
            <thead><tr><th>Item</th><th>Detail</th><th>Source</th></tr></thead>
            <tbody>{ROWS.map(([a, b, c]) => <tr key={a}><td data-label="Item" className="text-cream/85">{a}</td><td data-label="Detail" className="text-white">{b}</td><td data-label="Source" className="text-cream/70">{c}</td></tr>)}</tbody>
          </table>
        </div>
      </Section>
      <Section id="review" eyebrow="Conflicting information" title="Items held for client review" intro="These items differ between official sources. None of them is presented as confirmed anywhere on this website.">
        <ReviewFlag><p><strong className="text-white">Carpet areas.</strong> Website: 3 BHK 2,200 sq ft, 4 BHK 3,200 sq ft. RERA: {project.rera.apartmentTypes.map((t) => `${t.carpetSqM} sq m (${t.count})`).join(", ")}.</p></ReviewFlag>
        <ReviewFlag><p><strong className="text-white">Possession.</strong> Website: {project.possession}. RERA completion date: {project.rera.completionDate}.</p></ReviewFlag>
        <ReviewFlag><p><strong className="text-white">RERA status wording.</strong> The official disclaimer page says registration is still being obtained; the RERA portal shows registration {project.rera.number} approved on {project.rera.approvalDate}.</p></ReviewFlag>
        <ReviewFlag><p><strong className="text-white">Contact details.</strong> The official privacy and disclaimer pages list +91 92170 70170 and an office in Sector 86; the rest of the website lists {developer.phoneDisplay} and {developer.office}. This site uses the latter.</p></ReviewFlag>
      </Section>
      <Section eyebrow="Specifications and brochure" title="Finishes schedule">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="card p-6">
            <h3 className="page-h3 text-white">Fittings and finishes</h3>
            <p className="copy mt-2">SID Realtech has not published a specification schedule (flooring, fittings, kitchen, bathrooms, doors and windows). It will be added here when supplied; nothing has been assumed.</p>
          </div>
          <div className="card p-6">
            <h3 className="page-h3 text-white">Brochure</h3>
            <p className="copy mt-2">No brochure is published online. Request the approved brochure from the sales team.</p>
            <a href={brochure} target="_blank" rel="noopener" className="btn-gold mt-4"><MessageCircle size={16} strokeWidth={1.5} /> Request brochure</a>
          </div>
        </div>
      </Section>
    </PageShell>
  );
}
