import { LegalPage } from "@/components/Legal";
import { site } from "@/data/site";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta("Terms and Conditions", "Terms for visitors, exhibitors and sponsors of the Smart Mega School Admission Expo & Kids Carnival.", "/terms-and-conditions");

export default function Page() {
  return (
    <LegalPage title="Terms and Conditions" path="/terms-and-conditions" updated="11 December 2026">
      <div><h2>About these terms</h2><p>These terms apply to this website and to participation in exhibitions organised by {site.organiser}.</p></div>
      <div><h2>Visitors</h2><ul><li>Entry to the Agra edition and its Kids Carnival is free for visiting families.</li><li>Registration provides an entry pass; it does not guarantee admission to any school. Admission decisions are made by each school.</li><li>Children must be accompanied by a parent or guardian at all times, including in the Kids Carnival.</li><li>Lucky draw entry requires five School Passport stamps. Entering the draw does not guarantee a prize.</li></ul></div>
      <div><h2>Exhibitors</h2><ul><li>An enquiry does not reserve a stall. A booking is confirmed when the organiser acknowledges receipt of the booking amount.</li><li>The final stall position is allocated on full payment. Published floor plans are indicative until the organiser confirms the final layout.</li><li>Stall prices include 18% GST. Fascia branding, backdrop branding, stall modifications and customised requirements are charged separately.</li><li>Registered parent details are shared with exhibitors only where the parent has consented, and must be used only for admission-related contact.</li><li>The registration target for an edition is a target. It is not a guarantee of attendance or enquiries.</li></ul></div>
      <div><h2>Event information</h2><p>Programme items and session timings may change. Planned cities are not confirmed events until dates and a venue are announced on this website.</p></div>
      <div><h2>Images</h2><p>Unless labelled otherwise, images on this website are concept visuals and do not show a past event, a venue, a participating school or a real person.</p></div>
      <div><h2>Contact</h2><p>{site.contact.person}, {site.organiser}: {site.contact.phoneDisplay}.</p></div>
    </LegalPage>
  );
}
