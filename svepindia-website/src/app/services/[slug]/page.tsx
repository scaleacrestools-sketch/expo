import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { services, getService } from "@/content/services";
import { getProject } from "@/content/projects";
import { pageMeta } from "@/lib/seo";
import { Picture } from "@/components/Picture";
import { PageHero, SectionIntro } from "@/components/ui";
import { EnquiryForm } from "@/components/EnquiryForm";
import { Arrow } from "@/components/icons";

export const dynamicParams = false;
export const generateStaticParams = () => services.map((s) => ({ slug: s.slug }));

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const s = getService((await params).slug);
  if (!s) return {};
  return pageMeta(s.title, `${s.intro.slice(0, 150).replace(/\s+\S*$/, "")}…`, `/services/${s.slug}`);
}

export default async function ServicePage({ params }: { params: Promise<{ slug: string }> }) {
  const s = getService((await params).slug);
  if (!s) notFound();
  const index = services.indexOf(s);
  const projects = s.projects.map(getProject).filter((p) => !!p);
  const related = s.related.map(getService).filter((r) => !!r);

  return (
    <>
      <PageHero label={`Service ${String(index + 1).padStart(2, "0")}`} title={s.title} lead={s.short} crumbs={[{ name: "Services", href: "/services" }, { name: s.title, href: `/services/${s.slug}` }]} image={s.image} />

      <section className="section" aria-labelledby="overview-title">
        <div className="container split">
          <div className="sticky-col" data-reveal="up">
            <span className="label">Overview</span>
            <h2 id="overview-title" className="h2" style={{ marginTop: 24 }}>What we deliver</h2>
          </div>
          <div data-reveal="up">
            <div className="prose lead"><p>{s.intro}</p>{s.body.map((p) => <p key={p}>{p}</p>)}</div>
            <ul className="cap-list" style={{ marginTop: 48 }} aria-label="What is included">
              {s.capabilities.map((c) => <li key={c.title}><div><h3>{c.title}</h3></div>{c.text && <p>{c.text}</p>}</li>)}
            </ul>
          </div>
        </div>
      </section>

      {projects.length > 0 && (
        <section className="section section--alt" aria-labelledby="projects-title">
          <div className="container">
            <SectionIntro label="Related work" title="Examples from our events" id="projects-title" />
            <div className="card-grid">
              {projects.map((p) => (
                <article className="card" key={p.slug}>
                  <Link href={`/our-work/${p.slug}`} className="card__media" tabIndex={-1} aria-hidden="true"><Picture image={p.hero} sizes="(min-width: 900px) 33vw, 100vw" /></Link>
                  <p className="card__meta">{p.category}</p>
                  <h3><Link href={`/our-work/${p.slug}`}>{p.title}</Link></h3>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="section" aria-labelledby="enquire-title">
        <div className="container split">
          <div className="sticky-col">
            <span className="label">Enquire</span>
            <h2 id="enquire-title" className="h2" style={{ marginTop: 24 }}>Discuss your {s.enquiryType.toLowerCase()} requirements.</h2>
            <p className="muted" style={{ marginTop: 20 }}>Share a few details and our team will get back to you.</p>
          </div>
          <EnquiryForm defaultType={s.enquiryType} />
        </div>
      </section>

      {related.length > 0 && (
        <section className="section section--alt section--tight" aria-labelledby="related-title">
          <div className="container">
            <span className="label">Related services</span>
            <h2 id="related-title" className="sr-only">Related services</h2>
            <nav className="related" style={{ marginTop: 28 }} aria-label="Related services">
              {related.map((r) => <Link key={r.slug} href={`/services/${r.slug}`}>{r.title}<Arrow /></Link>)}
            </nav>
          </div>
        </section>
      )}
    </>
  );
}
