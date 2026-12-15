import { site } from "@/content/site";
import { services } from "@/content/services";
import { team } from "@/content/team";
import { img } from "@/lib/images";
import { pageMeta } from "@/lib/seo";
import { Picture } from "@/components/Picture";
import { Button, ContactCta, PageHero, SectionIntro } from "@/components/ui";
import { GalleryGrid } from "@/components/GalleryGrid";
import { gallery } from "@/content/gallery";

export const metadata = pageMeta(
  "About Us",
  "Smart Vision Event & Promotions is an award-winning event management company with 22+ years in the industry and 1,200+ events across India, with offices in Agra and New Delhi.",
  "/about-us",
);

export default function About() {
  return (
    <>
      <PageHero
        label="About us"
        title="Turning your vision into reality for over 22 years."
        lead="An award-winning corporate event management and wedding planning company, with a head office in Agra and a branch office in New Delhi."
        crumbs={[{ name: "About Us", href: "/about-us" }]}
        image={img("hero/smart-vision-team", "The Smart Vision team in black uniforms gathered around a founder holding an award plaque")}
      />

      <section className="section" aria-labelledby="story-title">
        <div className="container split">
          <div className="sticky-col" data-reveal="up">
            <span className="label">Our story</span>
            <h2 id="story-title" className="display" style={{ marginTop: 24 }}>One-stop hub for every event.</h2>
          </div>
          <div className="prose lead" data-reveal="up">
            <p>{site.legalName} is an event management and wedding planning company providing a wide range of services for corporate and personal events: live shows, celebrity events, entertainment events, star nights, product launches, theme parties, weddings, birthdays, fashion shows, ghazal nights and many more.</p>
            <p>Our trained and skilled event planners bring more than two decades of full-time experience in event management and wedding planning. We deliver out-of-the-box, innovative ideas with one goal: complete client satisfaction, at the best possible rates.</p>
            <p>From venue selection, hotel booking and hospitality to décor recommendations, catering, celebrity management and entertainment, we handle everything required to make your event memorable. We conceive, arrange, execute and style every arrangement so that your dream event becomes reality.</p>
          </div>
        </div>
      </section>

      <section className="section section--ink" aria-labelledby="numbers-title">
        <div className="container">
          <SectionIntro label="Track record" title="Numbers that tell our story" id="numbers-title" />
          <dl className="stats">
            {site.stats.map((s) => (
              <div className="stat" key={s.label}>
                <dt className="sr-only">{s.label}</dt>
                <dd style={{ margin: 0 }}><div className="stat__value">{s.value}<sup>{s.suffix}</sup></div><div className="stat__label" aria-hidden="true">{s.label}</div></dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="section" aria-labelledby="approach-title">
        <div className="container split split--reverse">
          <figure className="figure" data-reveal="up">
            <Picture image={img("gallery/awards-ceremony-smart-vision", "Award recipients holding plaques on a Smart Vision-branded stage")} sizes="(min-width: 900px) 55vw, 100vw" />
            <figcaption>A Smart Vision award ceremony.</figcaption>
          </figure>
          <div data-reveal="up">
            <span className="label">How we work</span>
            <h2 className="h2" style={{ marginTop: 24 }}>Creativity with precision, from brief to last guest.</h2>
            <ul className="cap-list" style={{ marginTop: 32 }}>
              <li><div><h3>Strategic event design</h3></div><p>Concepts and detailed planning aligned with your goals.</p></li>
              <li><div><h3>Venue, hospitality & logistics</h3></div><p>The right venue, hotels and every logistical arrangement.</p></li>
              <li><div><h3>Content, talent & entertainment</h3></div><p>Speakers, artists and celebrities, coordinated for you.</p></li>
              <li><div><h3>Production & technology</h3></div><p>Stage, audiovisual, live streaming and interactive experiences.</p></li>
              <li><div><h3>On-site execution</h3></div><p>A dedicated team on site, resolving issues before guests notice them.</p></li>
            </ul>
          </div>
        </div>
      </section>

      <section className="section section--alt" aria-labelledby="offices-title">
        <div className="container">
          <SectionIntro label="Where we are" title="Two offices, events across India" id="offices-title" />
          <div className="card-grid">
            {site.offices.map((o) => (
              <div key={o.label} className="card">
                <p className="card__meta">{o.label}</p>
                <h3 className="h3">{o.city}</h3>
                <address style={{ fontStyle: "normal" }} className="muted">{o.lines.map((l) => <span key={l} style={{ display: "block" }}>{l}</span>)}</address>
              </div>
            ))}
            <div className="card">
              <p className="card__meta">What we offer</p>
              <h3 className="h3">{services.length} service lines</h3>
              <p>From corporate conferences and MICE to Bollywood artists and destination weddings.</p>
              <div><Button href="/services" variant="ghost" size="sm">Our services</Button></div>
            </div>
          </div>
        </div>
      </section>

      {team.length > 0 && (
        <section className="section" aria-labelledby="team-title">
          <div className="container">
            <SectionIntro label="Team" title="The people behind the events" id="team-title" />
            <ul className="card-grid">{team.map((m) => <li key={m.name} className="card">{m.photo && <div className="card__media"><Picture image={m.photo} sizes="33vw" /></div>}<h3>{m.name}</h3><p>{m.role}</p></li>)}</ul>
          </div>
        </section>
      )}

      <section className="section" aria-labelledby="moments-title">
        <div className="container">
          <SectionIntro label="Moments" title="Behind the scenes" id="moments-title" action={<Button href="/gallery" variant="ghost" size="sm">Open the gallery</Button>} />
          <GalleryGrid items={[gallery[8], gallery[4], gallery[1], gallery[9]]} />
        </div>
      </section>

      <ContactCta />
    </>
  );
}
