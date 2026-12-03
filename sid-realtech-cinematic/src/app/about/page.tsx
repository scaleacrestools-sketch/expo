import type { Metadata } from "next";
import { ExternalLink } from "lucide-react";
import { PageHero, PageShell, Section } from "@/components/page/PageShell";
import { ABOUT } from "@/data/about";
import { developer, project } from "@/data/project";
import { img } from "@/scene/content";

export const metadata: Metadata = { title: "About SID Realtech | Ellington 86" };

function List({ items }: { items: readonly string[] }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {items.map((i) => <li key={i} className="card copy p-5">{i}</li>)}
    </ul>
  );
}

export default function About() {
  return (
    <PageShell path="/about">
      <PageHero image={img("podium-street")} eyebrow="About SID Realtech" title={ABOUT.heading}>
        {ABOUT.intro[0]}
      </PageHero>
      <Section eyebrow="Our background" title="Why SID Realtech exists">
        <div className="grid gap-8 md:grid-cols-2">
          <div className="prose-page">{ABOUT.background.map((p) => <p key={p}>{p}</p>)}</div>
          <div className="prose-page">{ABOUT.why.map((p) => <p key={p}>{p}</p>)}</div>
        </div>
      </Section>
      <Section eyebrow="We focus on" title="Design-led. Quality-driven. Trust-first."><List items={ABOUT.focus} /></Section>
      <Section eyebrow="Our commitment to every buyer" title="How we work with buyers"><List items={ABOUT.commitments} /></Section>
      <Section eyebrow="Design principles" title="Non-negotiable">
        <List items={ABOUT.principles} />
        <p className="copy mt-6 max-w-3xl">{ABOUT.ellington}</p>
      </Section>
      <Section eyebrow="Our philosophy" title="In summary"><List items={ABOUT.philosophy} /></Section>
      <Section eyebrow="Leadership" title={ABOUT.leader.name}>
        <p className="dt">{ABOUT.leader.role}</p>
        <p className="copy mt-2 max-w-3xl">{ABOUT.leader.bio}</p>
      </Section>
      <Section eyebrow="Developer information" title="Contact and registration">
        <div className="overflow-x-auto">
          <table className="tbl">
            <tbody>
              <tr><th>Developer brand</th><td>{developer.name}</td></tr>
              <tr><th>Office</th><td>{developer.office}</td></tr>
              <tr><th>Phone</th><td><a href={developer.phoneHref} className="underline underline-offset-4">{developer.phoneDisplay}</a></td></tr>
              <tr><th>Email</th><td><a href={`mailto:${developer.email}`} className="underline underline-offset-4">{developer.email}</a></td></tr>
              <tr><th>Ellington 86 promoter (RERA)</th><td>{project.rera.promoter}</td></tr>
              <tr><th>RERA registration</th><td>{project.rera.number}</td></tr>
            </tbody>
          </table>
        </div>
        <div className="mt-5 flex flex-wrap gap-2">
          <a href={developer.website} target="_blank" rel="noopener" className="btn-line">sidrealtech.com <ExternalLink size={14} /></a>
          <a href={developer.social.instagram} target="_blank" rel="noopener" className="btn-line">Instagram <ExternalLink size={14} /></a>
          <a href={developer.social.linkedin} target="_blank" rel="noopener" className="btn-line">LinkedIn <ExternalLink size={14} /></a>
          <a href={developer.social.youtube} target="_blank" rel="noopener" className="btn-line">YouTube <ExternalLink size={14} /></a>
        </div>
        <p className="note mt-4">Text on this page is quoted from <a href={ABOUT.source} className="underline underline-offset-4" target="_blank" rel="noopener">sidrealtech.com/about-us</a> (retrieved 3 December 2026).</p>
      </Section>
    </PageShell>
  );
}
