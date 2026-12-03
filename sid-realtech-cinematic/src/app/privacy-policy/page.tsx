import type { Metadata } from "next";
import { LegalText } from "@/components/page/LegalText";
import { PageShell, ReviewFlag, Section } from "@/components/page/PageShell";
import legal from "@/data/legal.json";

export const metadata: Metadata = { title: "Privacy Policy | Ellington 86 by SID Realtech" };

export default function Privacy() {
  return (
    <PageShell path="/privacy-policy">
      <section className="mx-auto max-w-6xl px-5 pt-32 sm:px-8 sm:pt-40">
        <p className="eyebrow">Legal information</p>
        <h1 className="page-h1 mt-3 text-white">Privacy Policy</h1>
      </section>
      <Section eyebrow="This preview website" title="What this site does with your data">
        <div className="prose-page max-w-3xl">
          <p>This preview sets no cookies and runs no analytics or tracking scripts.</p>
          <p>The enquiry form is in demonstration mode: it checks what you type in your browser and sends nothing. Nothing is stored on a server.</p>
          <p>If you arrive from a campaign link, its campaign parameters (for example utm_source) are kept in your browser&apos;s session storage for that visit only, so they can be attached to an enquiry once online enquiries are switched on. They are cleared when you close the tab.</p>
          <p>Links to WhatsApp, Google Maps and phone calls open those services, which have their own privacy policies.</p>
        </div>
      </Section>
      <Section eyebrow="SID Realtech" title="Official privacy policy" intro={<>Quoted from <a href={legal.privacy.source} className="underline underline-offset-4" target="_blank" rel="noopener">sidrealtech.com/privacy-policy</a>, retrieved {legal.retrieved}.</>}>
        <LegalText doc={legal.privacy} />
        <ReviewFlag><p>The contact details in section 11 of the official policy (+91 92170 70170, Sector 86) differ from those used elsewhere on sidrealtech.com (+91 92179 59590, Sector-89). Please confirm which are current.</p></ReviewFlag>
      </Section>
    </PageShell>
  );
}
