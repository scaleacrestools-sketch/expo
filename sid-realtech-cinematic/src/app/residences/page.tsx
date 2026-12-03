import type { Metadata } from "next";
import { ArrowRight, Lock } from "lucide-react";
import { PageHero, PageShell, ReviewFlag, Section } from "@/components/page/PageShell";
import { project } from "@/data/project";
import { PENDING_ROOMS, ROOMS, UNITS, img } from "@/scene/content";

export const metadata: Metadata = { title: "Residences | Ellington 86 by SID Realtech" };
const sqft = (m: string) => Math.round(parseFloat(m) * 10.7639).toLocaleString("en-IN");

export default function Residences() {
  return (
    <PageShell path="/residences">
      <PageHero image={img("living-dining")} eyebrow="Residences" title="Fifty-eight homes, four to a floor">
        {project.residences} exclusive residences in 3 and 4 BHK configurations, in a single {project.architecture} tower of {project.floors} storeys.
      </PageHero>

      <Section eyebrow="Configurations" title="3 and 4 BHK residences" intro="Areas and prices exactly as published on sidrealtech.com. Saleable areas and prices for each residence are shared by the sales team on request.">
        <div className="grid gap-4 md:grid-cols-2">
          {UNITS.map((u) => (
            <article key={u.id} className="card p-6">
              <h3 className="page-h3 text-white">{u.type}</h3>
              <dl className="mt-4 grid grid-cols-2 gap-4">
                <div><dt className="dt">Carpet area (website)</dt><dd className="dd">{u.area}</dd></div>
                <div><dt className="dt">Saleable area</dt><dd className="dd">On request</dd></div>
                <div><dt className="dt">Price</dt><dd className="dd">{project.priceFrom} onwards</dd></div>
                <div><dt className="dt">Per floor</dt><dd className="dd">{project.residencesPerFloor} residences</dd></div>
              </dl>
              <div className="mt-5 flex flex-wrap gap-2">
                <a href="/#plans" className="btn-gold">View floor plan <ArrowRight size={16} strokeWidth={1.5} /></a>
                <a href="/contact#book" className="btn-line">Book a visit</a>
              </div>
            </article>
          ))}
        </div>
        <ReviewFlag>
          <p>The Haryana RERA registration records three apartment types by carpet area, which differ from the website figures above:</p>
          <div className="mt-3 overflow-x-auto">
            <table className="tbl min-w-[22rem]">
              <thead><tr><th>RERA carpet area</th><th>Approx. sq ft</th><th>Apartments</th></tr></thead>
              <tbody>
                {project.rera.apartmentTypes.map((t) => (
                  <tr key={t.carpetSqM}><td>{t.carpetSqM} sq m</td><td>{sqft(t.carpetSqM)}</td><td>{t.count}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3">The website areas (2,200 and 3,200 sq ft) are not presented as confirmed. Please confirm the correct carpet areas before public release.</p>
        </ReviewFlag>
      </Section>

      <Section eyebrow="Inside the residence" title="A representative home, room by room" intro="Each room below has its own cinematic camera move in the virtual tour, built from official renders and the official project film.">
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {ROOMS.map((r) => (
            <li key={r.id}>
              <a href={`/#tour-${r.id}`} className="card group block overflow-hidden">
                <img src={img(r.image, true)} alt={`${r.name}, artist's impression`} loading="lazy" className="aspect-[16/10] w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
                <div className="p-5">
                  <h3 className="page-h3 text-white">{r.name}</h3>
                  <p className="copy mt-1">{r.line}</p>
                  <p className="note mt-2">{r.source}</p>
                  <span className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-gold-light">Enter this room <ArrowRight size={16} /></span>
                </div>
              </a>
            </li>
          ))}
          {PENDING_ROOMS.map((n) => (
            <li key={n} className="card flex min-h-40 flex-col justify-center border-dashed p-5">
              <h3 className="page-h3 flex items-center gap-2 text-cream/90"><Lock size={18} /> {n}</h3>
              <p className="note mt-2">Awaiting an official render from SID Realtech. Nothing is shown in its place.</p>
            </li>
          ))}
        </ul>
      </Section>
    </PageShell>
  );
}
