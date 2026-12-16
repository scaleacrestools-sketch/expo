import Link from "next/link";
import type { ReactNode } from "react";
import type { Img } from "@/lib/images";
import { breadcrumbLd, JsonLd } from "@/lib/seo";
import { site, telHref, mailHref } from "@/content/site";
import { img } from "@/lib/images";
import { Arrow } from "./icons";
import { Picture } from "./Picture";

type BtnProps = { href: string; children: ReactNode; variant?: "primary" | "accent" | "ghost"; size?: "sm"; external?: boolean; className?: string; track?: string };

export function Button({ href, children, variant = "primary", size, external, className = "", track }: BtnProps) {
  const cls = `btn btn--${variant}${size ? " btn--sm" : ""} ${className}`.trim();
  const inner = (<>{children}<Arrow /></>);
  if (external || /^(https?:|mailto:|tel:)/.test(href)) {
    const ext = /^https?:/.test(href);
    return <a className={cls} href={href} data-track={track} {...(ext ? { target: "_blank", rel: "noopener" } : {})}>{inner}{ext && <span className="sr-only"> (opens in a new tab)</span>}</a>;
  }
  return <Link className={cls} href={href} data-track={track}>{inner}</Link>;
}

export function SectionIntro({ label, title, text, action, id }: { label: string; title: ReactNode; text?: ReactNode; action?: ReactNode; id?: string }) {
  return (
    <div className="section-intro" data-reveal="up">
      <span className="label">{label}</span>
      <div className="section-intro__row">
        <h2 id={id}>{title}</h2>
        {action}
      </div>
      {text && <p className="lead muted">{text}</p>}
    </div>
  );
}

export type Crumb = { name: string; href: string };

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  const all = [{ name: "Home", href: "/" }, ...items];
  return (
    <nav className="breadcrumbs" aria-label="Breadcrumb">
      <JsonLd data={breadcrumbLd(all)} />
      <ol>
        {all.map((c, i) => (
          <li key={c.href}>{i === all.length - 1 ? <span aria-current="page">{c.name}</span> : <Link href={c.href}>{c.name}</Link>}</li>
        ))}
      </ol>
    </nav>
  );
}

export function PageHero({ label, title, lead, crumbs, image, mark, children }: { label: string; title: ReactNode; lead?: ReactNode; crumbs: Crumb[]; image?: Img; mark?: string; children?: ReactNode }) {
  return (
    <header className={`page-hero on-dark${image ? " page-hero--image" : ""}`}>
      {image && <div className="page-hero__media"><Picture image={image} priority sizes="100vw" /></div>}
      {mark && <span className="page-hero__mark" aria-hidden="true">{mark}</span>}
      <div className="container page-hero__inner">
        <Breadcrumbs items={crumbs} />
        <div style={{ marginTop: 40 }}><span className="label">{label}</span></div>
        <h1>{title}</h1>
        {lead && <p className="lead">{lead}</p>}
        {children && <div style={{ marginTop: 32 }}>{children}</div>}
      </div>
      {image?.concept && <p className="concept-tag concept-tag--hero">Concept visual</p>}
    </header>
  );
}

export function ContactCta({ title = <>Let&rsquo;s create something <span>extraordinary.</span></>, text }: { title?: ReactNode; text?: string }) {
  return (
    <section className="cta on-dark" aria-labelledby="cta-title">
      <div className="cta__media"><Picture image={img("hero/smart-vision-team", "")} alt="" sizes="100vw" /></div>
      <div className="container cta__inner">
        <span className="label">Start a conversation</span>
        <h2 id="cta-title" data-reveal="up">{title}</h2>
        <p data-reveal="up">{text ?? "Corporate events, conferences, MICE, exhibitions, brand promotions, artist shows and weddings. Tell us what you are planning and our team in Agra and New Delhi will take it from there."}</p>
        <div className="btn-row">
          <Button href="/contact-us" variant="accent">Plan your event</Button>
          <Button href={telHref()} variant="ghost" track="phone">Call {site.phones[0].display}</Button>
        </div>
        <div className="cta__contact">
          <a href={mailHref("Event enquiry")} data-track="email">{site.email}</a>
          <a href={telHref(1)} data-track="phone">{site.phones[1].display}</a>
        </div>
      </div>
    </section>
  );
}
