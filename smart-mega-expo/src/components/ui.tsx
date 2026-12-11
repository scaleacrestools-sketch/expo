import Link from "next/link";
import Image from "next/image";
import type { ReactNode } from "react";
import { Check } from "lucide-react";
import { images } from "@/data/images";
import type { ImageKey } from "@/lib/types";

export function Eyebrow({ children, light, className = "" }: { children: ReactNode; light?: boolean; className?: string }) {
  return <p className={`eyebrow ${light ? "eyebrow-light" : ""} ${className}`}>{children}</p>;
}

/** Section heading in the reference's two-tone style: pass `accent` for the highlighted tail. */
export function SectionHeading({ eyebrow, title, accent, lead, center, as: Tag = "h2", light }: {
  eyebrow?: string; title: string; accent?: string; lead?: ReactNode; center?: boolean; as?: "h1" | "h2"; light?: boolean;
}) {
  return (
    <div className={`${center ? "mx-auto text-center" : ""} max-w-3xl`}>
      {eyebrow && <Eyebrow light={light} className={center ? "justify-center" : ""}>{eyebrow}</Eyebrow>}
      <Tag className={`h-section mt-3 text-balance ${light ? "!text-white" : ""}`}>
        {title} {accent && <span className="accent">{accent}</span>}
      </Tag>
      {lead && <p className={`mt-4 text-[1.0625rem] ${light ? "text-white/85" : "text-ink-2"}`}>{lead}</p>}
    </div>
  );
}

type BtnVariant = "primary" | "navy" | "outline" | "glass";
export function ButtonLink({ href, children, variant = "primary", size, block, className = "", ...rest }: {
  href: string; children: ReactNode; variant?: BtnVariant; size?: "lg" | "sm"; block?: boolean; className?: string;
} & Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href">) {
  const cls = `btn btn-${variant} ${size ? `btn-${size}` : ""} ${block ? "btn-block" : ""} ${className}`;
  const external = /^(https?:|tel:|mailto:)/.test(href);
  if (external) return <a href={href} className={cls} {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})} {...rest}>{children}</a>;
  return <Link href={href} className={cls} {...rest}>{children}</Link>;
}

export function Photo({ name, className = "", sizes = "(min-width: 1024px) 50vw, 100vw", priority, fill = true }: {
  name: ImageKey; className?: string; sizes?: string; priority?: boolean; fill?: boolean;
}) {
  const img = images[name];
  return fill
    ? <Image src={img.src} alt={img.alt} fill sizes={sizes} priority={priority} className={`object-cover ${className}`} />
    : <Image src={img.src} alt={img.alt} width={img.w} height={img.h} sizes={sizes} priority={priority} className={className} />;
}

export function CheckList({ items, columns = 2, light }: { items: string[]; columns?: 1 | 2 | 3; light?: boolean }) {
  const cols = columns === 3 ? "sm:grid-cols-2 lg:grid-cols-3" : columns === 2 ? "sm:grid-cols-2" : "";
  return (
    <ul className={`grid gap-x-6 gap-y-2.5 ${cols}`}>
      {items.map((it) => (
        <li key={it} className={`flex items-start gap-2.5 text-[0.95rem] ${light ? "text-white/90" : "text-ink"}`}>
          <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-yellow text-navy-deep"><Check size={13} strokeWidth={3} aria-hidden /></span>
          {it}
        </li>
      ))}
    </ul>
  );
}

export function ConceptNote({ children = "Concept visuals created for this exhibition — not photographs of a previous edition.", className = "" }: { children?: ReactNode; className?: string }) {
  return <p className={`text-xs text-ink-2 ${className}`}>{children}</p>;
}

export function Breadcrumbs({ items }: { items: { label: string; href?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="text-[0.8125rem] text-white/80">
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
        {items.map((it, i) => (
          <li key={it.label} className="flex items-center gap-2">
            {i > 0 && <span aria-hidden>/</span>}
            {it.href ? <Link href={it.href} className="underline-offset-2 hover:underline">{it.label}</Link> : <span aria-current="page" className="text-white">{it.label}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** Inner-page hero: navy photo banner with breadcrumb, used by every secondary page. */
export function PageHero({ eyebrow, title, accent, lead, image, crumbs, children }: {
  eyebrow: string; title: string; accent?: string; lead?: string; image: ImageKey; crumbs: { label: string; href?: string }[]; children?: ReactNode;
}) {
  return (
    <section className="on-dark relative isolate overflow-hidden bg-navy-deep text-white">
      <Photo name={image} priority sizes="100vw" className="-z-10 opacity-40" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-navy-deep via-navy-deep/85 to-navy/40" />
      <div className="container-site py-14 md:py-20">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, ...crumbs]} />
        <Eyebrow light className="mt-6">{eyebrow}</Eyebrow>
        <h1 className="h-display mt-3 max-w-3xl text-balance !text-white">{title} {accent && <span className="accent">{accent}</span>}</h1>
        {lead && <p className="mt-5 max-w-2xl text-lg text-white/90">{lead}</p>}
        {children && <div className="mt-7 flex flex-wrap gap-3">{children}</div>}
      </div>
    </section>
  );
}

export function JsonLd({ data }: { data: Record<string, unknown> | Record<string, unknown>[] }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
