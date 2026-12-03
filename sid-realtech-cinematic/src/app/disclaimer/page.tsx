import type { Metadata } from "next";
import { LegalText } from "@/components/page/LegalText";
import { PageShell, ReviewFlag, Section } from "@/components/page/PageShell";
import legal from "@/data/legal.json";
import { project } from "@/data/project";

export const metadata: Metadata = { title: "Legal Disclaimer | Ellington 86 by SID Realtech" };

export default function Disclaimer() {
  return (
    <PageShell path="/disclaimer">
      <section className="mx-auto max-w-6xl px-5 pt-32 sm:px-8 sm:pt-40">
        <p className="eyebrow">Legal information</p>
        <h1 className="page-h1 mt-3 text-white">Legal Disclaimer</h1>
      </section>
      <Section eyebrow="Regulatory" title="RERA registration">
        <div className="prose-page max-w-3xl">
          <p>{project.rera.statement}</p>
          <p>Registered name: {project.rera.registeredName}. Address: {project.rera.registeredAddress}. Approved {project.rera.approvalDate}. Completion date in the registration: {project.rera.completionDate}.</p>
        </div>
        <ReviewFlag><p>Section 5 of the official disclaimer below still says RERA registration is being obtained. The RERA portal shows it approved. The wording on sidrealtech.com should be updated before public release.</p></ReviewFlag>
      </Section>
      <Section eyebrow="This preview website" title="About the visuals">
        <div className="prose-page max-w-3xl">
          <p>The cinematic sequences are camera moves over SID Realtech&apos;s official renders and project film. The sky and cloud passages, the light transition into the residence and the morning, sunset and evening lighting options are illustrative effects. They do not show actual views, sunlight or surroundings.</p>
          <p>Floor numbers in the tower explorer are counted on the official render as a concept preview; they are not official floor numbers or live availability. The interior tour shows a representative residence, not a specific apartment.</p>
        </div>
      </Section>
      <Section eyebrow="SID Realtech" title="Official disclaimer" intro={<>Quoted from <a href={legal.disclaimer.source} className="underline underline-offset-4" target="_blank" rel="noopener">sidrealtech.com/disclaimer</a>, retrieved {legal.retrieved}.</>}>
        <LegalText doc={legal.disclaimer} />
      </Section>
    </PageShell>
  );
}
