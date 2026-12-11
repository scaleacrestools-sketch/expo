import { LegalPage } from "@/components/Legal";
import { site } from "@/data/site";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta("Privacy Policy", "How Smart Vision – Event & Promotions collects, uses and shares personal information for the Smart Mega School Admission Expo.", "/privacy-policy");

export default function Page() {
  return (
    <LegalPage title="Privacy Policy" path="/privacy-policy" updated="11 December 2026">
      <div><h2>Who we are</h2><p>{site.organiser} organises the {site.name}. This policy explains what personal information we collect through this website and how we use it.</p></div>
      <div><h2>What we collect</h2><ul><li><strong>Parents:</strong> name, mobile number, city or locality, the class for which admission is sought, preferred school type and preferred day; email address if you choose to give it.</li><li><strong>Schools and sponsors:</strong> the representative&rsquo;s name, designation, organisation, phone number, email address and enquiry details.</li><li><strong>Campaign information:</strong> the advertisement or link that brought you to the site (for example UTM parameters), so we can understand which channels work.</li></ul><p>We do not ask for children&rsquo;s names, dates of birth or other sensitive information about children.</p></div>
      <div><h2>How we use it</h2><ul><li>To issue your entry pass and send information about the event you registered for.</li><li>To respond to stall and sponsorship enquiries.</li><li>To record attendance at the venue.</li><li>To measure and improve our marketing.</li></ul></div>
      <div><h2>Your consent choices</h2><p>The registration form has separate choices. Event communications are needed to send your pass. Sharing your admission enquiry with exhibiting schools is optional and happens only if you tick that box. Future event marketing is optional too. Reports given to exhibitors include only parents who opted in to sharing.</p></div>
      <div><h2>Advertising and analytics</h2><p>We may use Google Analytics, Google Ads and Meta tools to measure visits and conversions. We do not send your name or contact details to these platforms in readable form.</p></div>
      <div><h2>Keeping and deleting data</h2><p>We keep registration and enquiry records for as long as needed to run the event and meet legal obligations. You can ask us to correct or delete your information, or withdraw a consent, by contacting us.</p></div>
      <div><h2>Contact</h2><p>{site.contact.person}, {site.organiser}. Phone or WhatsApp: {site.contact.phoneDisplay}.</p></div>
    </LegalPage>
  );
}
