import { site, mailHref } from "@/content/site";
import { pageMeta } from "@/lib/seo";
import { PageHero } from "@/components/ui";

export const metadata = pageMeta("Privacy Policy", "How Smart Vision Event & Promotions handles the personal information you share through this website.", "/privacy-policy");

/** Drafted because the old site's privacy page returned 404. Awaiting SVEP's legal review (docs/implementation-report.md). */
export default function Privacy() {
  return (
    <>
      <PageHero label="Legal" title="Privacy policy" crumbs={[{ name: "Privacy Policy", href: "/privacy-policy" }]} />
      <section className="section">
        <div className="container prose">
          <p className="lead">This notice explains how {site.legalName} (&ldquo;Smart Vision&rdquo;, &ldquo;we&rdquo;) handles personal information shared through this website.</p>
          <h2 className="h3" style={{ marginTop: 48 }}>What we collect</h2>
          <p style={{ marginTop: 16 }}>When you send an enquiry we receive the details you enter: your name, email address, phone number, organisation, the type of event, its city and date, and your message. We also record the page you sent it from and any campaign parameters in the link you followed.</p>
          <h2 className="h3" style={{ marginTop: 40 }}>How we use it</h2>
          <p style={{ marginTop: 16 }}>Only to reply to your enquiry and to plan and deliver the event you ask about. We do not sell your information.</p>
          <h2 className="h3" style={{ marginTop: 40 }}>Who receives it</h2>
          <p style={{ marginTop: 16 }}>Our team, and the service providers that deliver enquiries to us (email or form-processing services). Event registrations, stall bookings and sponsorship enquiries for our exhibitions are handled on each event&rsquo;s own website under its own privacy notice.</p>
          <h2 className="h3" style={{ marginTop: 40 }}>Cookies and analytics</h2>
          <p style={{ marginTop: 16 }}>This website does not set advertising or analytics cookies unless such tools are switched on, in which case this notice will be updated to name them.</p>
          <h2 className="h3" style={{ marginTop: 40 }}>Your choices</h2>
          <p style={{ marginTop: 16 }}>To see, correct or delete the information you sent us, email <a className="text-link" href={mailHref("Privacy request")}>{site.email}</a>.</p>
        </div>
      </section>
    </>
  );
}
