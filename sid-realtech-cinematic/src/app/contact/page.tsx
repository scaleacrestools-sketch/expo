import type { Metadata } from "next";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { EnquiryForm } from "@/components/enquiry/EnquiryForm";
import { PageShell, Section } from "@/components/page/PageShell";
import { DIRECTIONS_URL, developer, project } from "@/data/project";

export const metadata: Metadata = { title: "Contact & Book a Visit | Ellington 86 by SID Realtech" };

export default function Contact() {
  const cards = [
    { icon: Phone, title: "Call", body: developer.phoneDisplay, href: developer.phoneHref, cta: "Call now" },
    { icon: MessageCircle, title: "WhatsApp", body: "Message the sales team", href: developer.whatsappHref, cta: "Open WhatsApp", ext: true },
    { icon: Mail, title: "Email", body: developer.email, href: `mailto:${developer.email}`, cta: "Write an email" },
    { icon: MapPin, title: "Office", body: developer.office, href: DIRECTIONS_URL, cta: "Directions to site", ext: true },
  ];
  return (
    <PageShell path="/contact">
      <section className="mx-auto max-w-6xl px-5 pb-6 pt-32 sm:px-8 sm:pt-40">
        <p className="eyebrow">Contact Us</p>
        <h1 className="page-h1 mt-3 text-white">Speak with SID Realtech</h1>
        <p className="copy mt-4 max-w-2xl">For Ellington 86, {project.locationFull}. There is no pressure to proceed and no obligation to enquire.</p>
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map((c) => (
            <li key={c.title} className="card flex flex-col p-5">
              <c.icon className="text-gold-light" size={22} strokeWidth={1.5} />
              <h2 className="page-h3 mt-3 text-white">{c.title}</h2>
              <p className="copy mt-1 break-words">{c.body}</p>
              <a href={c.href} {...(c.ext ? { target: "_blank", rel: "noopener" } : {})} className="btn-line mt-4 self-start">{c.cta}</a>
            </li>
          ))}
        </ul>
      </section>
      <Section id="book" eyebrow="Book a visit" title="Arrange a site visit">
        <div className="card max-w-3xl p-5 sm:p-8">
          <EnquiryForm />
        </div>
      </Section>
      <Section id="brochure" eyebrow="Brochure" title="Request the brochure" intro="The brochure is sent by the SID Realtech sales team. Leave your details and they will share it with you.">
        <div className="card max-w-3xl p-5 sm:p-8">
          <EnquiryForm heading="Request the brochure" submitLabel="Request the brochure" topic="request the Ellington 86 brochure" />
        </div>
      </Section>
    </PageShell>
  );
}
