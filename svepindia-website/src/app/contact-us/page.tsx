import { site, telHref, mailHref } from "@/content/site";
import { pageMeta } from "@/lib/seo";
import { PageHero } from "@/components/ui";
import { EnquiryForm } from "@/components/EnquiryForm";

export const metadata = pageMeta("Contact Us", `Contact Smart Vision Event & Promotions in Agra or New Delhi. Call ${site.phones[0].display} or email ${site.email} to plan your event.`, "/contact-us");

export default function Contact() {
  return (
    <>
      <PageHero label="Contact" title="Let's talk about your event." lead="Tell us what you are planning. Our team will get back to you shortly." crumbs={[{ name: "Contact Us", href: "/contact-us" }]} mark="Hello" />
      <section className="section" aria-labelledby="form-title">
        <div className="container split">
          <div className="sticky-col">
            <h2 className="sr-only">Contact details</h2>
            <dl className="contact-list">
              <div><dt>Call us</dt><dd>{site.phones.map((p, i) => <a key={p.e164} href={telHref(i)} data-track="phone" style={{ display: "table", marginBottom: 6 }}>{p.display}</a>)}</dd></div>
              <div><dt>Email</dt><dd><a href={mailHref("Event enquiry")} data-track="email">{site.email}</a></dd></div>
              {site.offices.map((o) => (
                <div key={o.label}>
                  <dt>{o.label}, {o.city}</dt>
                  <dd>
                    <address style={{ fontStyle: "normal" }}>{o.lines.map((l) => <span key={l} style={{ display: "block" }}>{l}</span>)}</address>
                    <a className="text-link" style={{ fontSize: "var(--fs-small)", border: 0 }} href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`Smart Vision Event and Promotions ${o.lines.join(", ")}`)}`} target="_blank" rel="noopener">Directions<span className="sr-only"> to the {o.city} office (opens in a new tab)</span></a>
                  </dd>
                </div>
              ))}
            </dl>
          </div>
          <div>
            <span className="label">Enquiry form</span>
            <h2 id="form-title" className="h2" style={{ margin: "24px 0 32px" }}>Plan your event with us.</h2>
            <EnquiryForm />
          </div>
        </div>
      </section>
    </>
  );
}
