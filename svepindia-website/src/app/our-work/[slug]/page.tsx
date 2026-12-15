import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { projects, getProject } from "@/content/projects";
import { pageMeta } from "@/lib/seo";
import { Picture } from "@/components/Picture";
import { ContactCta, PageHero, SectionIntro } from "@/components/ui";

export const dynamicParams = false;
export const generateStaticParams = () => projects.map((p) => ({ slug: p.slug }));

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = getProject((await params).slug);
  return p ? pageMeta(p.title, `${p.category} by Smart Vision Event & Promotions. ${p.overview[0].slice(0, 120).replace(/\s+\S*$/, "")}…`, `/our-work/${p.slug}`) : {};
}

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const p = getProject((await params).slug);
  if (!p) notFound();
  const i = projects.indexOf(p);
  const others = [projects[(i + 1) % projects.length], projects[(i + 2) % projects.length]];
  return (
    <>
      <PageHero label={p.category} title={p.title} crumbs={[{ name: "Our Work", href: "/our-work" }, { name: p.title, href: `/our-work/${p.slug}` }]} image={p.hero} />
      <section className="section" aria-labelledby="overview-title">
        <div className="container split">
          <div className="sticky-col">
            <span className="label">Overview</span>
            <h2 id="overview-title" className="sr-only">Project overview</h2>
            <dl className="facts" style={{ marginTop: 28 }}>
              {p.facts.map((f) => <div key={f.label}><dt>{f.label}</dt><dd>{f.value}</dd></div>)}
            </dl>
            <h3 className="card__meta" style={{ marginTop: 32, marginBottom: 14 }}>Services</h3>
            <ul className="tag-list">{p.services.map((s) => <li key={s}>{s}</li>)}</ul>
          </div>
          <div data-reveal="up">
            <div className="prose lead">{p.overview.map((t) => <p key={t}>{t}</p>)}</div>
            {[p.hero, ...p.images].map((im) => (
              <figure key={im.key} className="figure" style={{ marginTop: 48 }}>
                <Picture image={im} sizes="(min-width: 900px) 58vw, 100vw" />
                <figcaption>{im.alt}.</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>
      <section className="section section--alt" aria-labelledby="more-title">
        <div className="container">
          <SectionIntro label="More work" title="Related projects" id="more-title" />
          <div className="card-grid">
            {others.map((o) => (
              <article className="card" key={o.slug}>
                <Link href={`/our-work/${o.slug}`} className="card__media" tabIndex={-1} aria-hidden="true"><Picture image={o.hero} sizes="(min-width: 900px) 45vw, 100vw" /></Link>
                <p className="card__meta">{o.category}</p>
                <h3><Link href={`/our-work/${o.slug}`}>{o.title}</Link></h3>
              </article>
            ))}
          </div>
        </div>
      </section>
      <ContactCta title={<>Planning something <span>similar?</span></>} />
    </>
  );
}
