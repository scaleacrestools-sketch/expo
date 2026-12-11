import Link from "next/link";
import Image from "next/image";
import type { ReactNode } from "react";
import { images } from "@/data/images";
import type { ImageKey } from "@/lib/types";

export function Eyebrow({ children, light, both, className = "" }: { children: ReactNode; light?: boolean; both?: boolean; className?: string }) {
  return <p className={`eyebrow ${light ? "eyebrow-light" : ""} ${both ? "eyebrow-both" : ""} ${className}`}>{children}</p>;
}

/** Section heading in the reference's style: gold-ruled kicker, uppercase two-tone title, optional lede. */
export function SectionHeading({ eyebrow, title, accent, lead, center, as: Tag = "h2", light }: {
  eyebrow?: string; title: string; accent?: string; lead?: ReactNode; center?: boolean; as?: "h1" | "h2"; light?: boolean;
}) {
  return (
    <div className={center ? "mx-auto max-w-[760px] text-center" : "max-w-3xl"}>
      {eyebrow && <Eyebrow light={light} className={center ? "justify-center" : ""}>{eyebrow}</Eyebrow>}
      <Tag className={`h-section mt-2 text-balance ${light ? "!text-white" : ""}`}>
        {title} {accent && <span className="accent">{accent}</span>}
      </Tag>
      {lead && <p className={`lede mt-3 ${center ? "mx-auto" : ""} ${light ? "!text-white/90" : ""}`}>{lead}</p>}
    </div>
  );
}

type BtnVariant = "primary" | "outline" | "glass" | "plum" | "wa" | "indigo";
export function ButtonLink({ href, children, variant = "primary", size, block, className = "", ...rest }: {
  href: string; children: ReactNode; variant?: BtnVariant; size?: "lg" | "sm"; block?: boolean; className?: string;
} & Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href">) {
  const cls = `btn btn-${variant === "indigo" ? "outline" : variant} ${size ? `btn-${size}` : ""} ${block ? "btn-block" : ""} ${className}`;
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
  return (
    <ul className={`ticks ${columns > 1 ? "ticks-2" : ""} ${columns === 3 ? "lg:!grid-cols-3" : ""} ${light ? "text-white/90" : "text-ink"}`}>
      {items.map((it) => <li key={it}>{it}</li>)}
    </ul>
  );
}

export function ConceptNote({ children = "Concept visuals created for this exhibition — not photographs of a previous edition.", className = "" }: { children?: ReactNode; className?: string }) {
  return <p className={`note ${className}`}>{children}</p>;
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

/** Inner-page banner in the reference's centred style: photo, radial plum wash, gold hairline. */
export function PageHero({ eyebrow, title, accent, lead, image, crumbs, children }: {
  eyebrow: string; title: string; accent?: string; lead?: string; image: ImageKey; crumbs: { label: string; href?: string }[]; children?: ReactNode;
}) {
  return (
    <section className="vh4">
      <Photo name={image} priority sizes="100vw" className="-z-20" />
      <div className="container-site max-w-[940px] py-10">
        <div className="mb-4 flex justify-center"><Breadcrumbs items={[{ label: "Home", href: "/" }, ...crumbs]} /></div>
        <Eyebrow both className="justify-center">{eyebrow}</Eyebrow>
        <h1 className="text-balance">{title} {accent && <span>{accent}</span>}</h1>
        {lead && <p className="mx-auto max-w-2xl text-[clamp(0.95rem,0.9rem+0.3vw,1.15rem)] font-semibold text-white/95">{lead}</p>}
        {children && <div className="mt-6 flex flex-wrap justify-center gap-2.5">{children}</div>}
      </div>
    </section>
  );
}

export function JsonLd({ data }: { data: Record<string, unknown> | Record<string, unknown>[] }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
