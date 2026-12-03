import type { ReactNode } from "react";
import { MessageCircle, Phone } from "lucide-react";
import { SiteHeader } from "@/components/nav/SiteHeader";
import { Wordmark } from "@/components/common/Wordmark";
import { EXPERIENCE, INFORMATION } from "@/data/nav";
import { developer, project } from "@/data/project";
import { logos } from "@/lib/assets";

/** Normal scrolling layout for the information pages. */
export function PageShell({ path, children }: { path: string; children: ReactNode }) {
  return (
    <div className="min-h-dvh bg-ink text-cream">
      <a href="#content" className="skip-link">Skip to content</a>
      <SiteHeader path={path} />
      <main id="content">{children}</main>
      <Footer />
    </div>
  );
}

export function PageHero({ image, eyebrow, title, children }: { image: string; eyebrow: string; title: string; children?: ReactNode }) {
  return (
    <section className="relative flex min-h-[min(72svh,46rem)] items-end overflow-hidden">
      <img src={image} alt="" className="absolute inset-0 h-full w-full object-cover" />
      <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-ink via-ink/75 to-ink/20" />
      <div aria-hidden className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-ink/70 to-transparent" />
      <div className="relative mx-auto w-full max-w-6xl px-5 pb-10 pt-32 sm:px-8 sm:pb-14">
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="page-h1 mt-3 max-w-4xl text-white">{title}</h1>
        {children && <div className="copy mt-4 max-w-2xl text-[1.0625rem]">{children}</div>}
        <p className="mt-5 inline-block rounded-full bg-ink/70 px-3 py-1 text-xs text-cream/85">Artist&apos;s impression</p>
      </div>
    </section>
  );
}

export function Section({ id, eyebrow, title, children, intro }: { id?: string; eyebrow?: string; title: string; intro?: ReactNode; children: ReactNode }) {
  return (
    <section id={id} className="mx-auto max-w-6xl scroll-mt-24 px-5 py-14 sm:px-8 sm:py-20">
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h2 className="page-h2 mt-2 text-white">{title}</h2>
      {intro && <div className="copy mt-4 max-w-3xl">{intro}</div>}
      <div className="mt-8">{children}</div>
    </section>
  );
}

export function ReviewFlag({ children }: { children: ReactNode }) {
  return (
    <div role="note" className="mt-4 flex flex-col gap-2 rounded-2xl border border-[#f3c969]/45 bg-[#f3c969]/[.07] p-4 sm:flex-row sm:items-start sm:gap-3">
      <span className="flag shrink-0 self-start">For client review</span>
      <div className="copy text-[0.95rem]">{children}</div>
    </div>
  );
}

function Footer() {
  return (
    <footer className="border-t border-cream/10 bg-[#0a0807]">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1.2fr]">
        <div>
          <div className="flex items-center gap-3">
            <img src={logos.light} alt="SID Realtech" className="h-11 w-auto" />
            <span aria-hidden className="h-7 w-px bg-cream/30" />
            <Wordmark className="text-[1.1rem]" />
          </div>
          <p className="copy mt-4">{developer.tagline}</p>
          <p className="note mt-4">HRERA registration no. {project.rera.number}. Promoter: {project.rera.promoter}. <a href={project.rera.portalUrl} target="_blank" rel="noopener" className="underline decoration-gold-light underline-offset-4">Verify on haryanarera.gov.in</a></p>
        </div>
        <nav aria-label="Experience links">
          <p className="eyebrow">Experience</p>
          <ul className="mt-3 grid gap-1">
            {EXPERIENCE.map((i) => <li key={i.label}><a href={i.href} className="flex min-h-11 items-center text-[0.95rem] text-cream hover:text-gold-light">{i.label}</a></li>)}
          </ul>
        </nav>
        <nav aria-label="Information links">
          <p className="eyebrow">Information</p>
          <ul className="mt-3 grid gap-1">
            {INFORMATION.map((i) => <li key={i.label}><a href={i.href} className="flex min-h-11 items-center text-[0.95rem] text-cream hover:text-gold-light">{i.label}</a></li>)}
          </ul>
        </nav>
        <div>
          <p className="eyebrow">Contact</p>
          <p className="copy mt-3">{developer.office}</p>
          <p className="mt-2 break-all"><a href={`mailto:${developer.email}`} className="text-cream underline decoration-cream/30 underline-offset-4 hover:text-gold-light">{developer.email}</a></p>
          <div className="mt-4 grid gap-2">
            <a href={developer.phoneHref} className="btn-gold"><Phone size={16} strokeWidth={1.5} /> {developer.phoneDisplay}</a>
            <a href={developer.whatsappHref} target="_blank" rel="noopener" className="btn-line"><MessageCircle size={16} strokeWidth={1.5} /> WhatsApp</a>
          </div>
        </div>
      </div>
      <div className="border-t border-cream/10">
        <p className="note mx-auto max-w-6xl px-5 py-6 sm:px-8">
          {project.disclaimer} Preview website for client review; not yet approved for public release.
        </p>
      </div>
    </footer>
  );
}
