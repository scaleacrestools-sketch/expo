import { LegalPage } from "@/components/Legal";
import { getFeaturedEvent } from "@/data/events";
import { site } from "@/data/site";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta("Cancellation Policy", "Cancellation, refund and transfer terms for exhibitor stall bookings at the Smart Mega School Admission Expo.", "/cancellation-policy");

export default function Page() {
  const ev = getFeaturedEvent();
  return (
    <LegalPage title="Cancellation Policy" path="/cancellation-policy" updated="11 December 2026">
      <div><h2>Stall bookings: {ev.name}</h2><ul>{ev.bookingPolicy.map((p) => <li key={p}>{p}</li>)}</ul></div>
      <div><h2>Transfers</h2><p>If your school cannot take part, you may ask to transfer your stall to another school. Transfers need the organiser&rsquo;s written approval.</p></div>
      <div><h2>Postponement or cancellation by the organiser</h2><p>The organiser will set out what happens to bookings if an edition is postponed or cancelled, and will publish that here before any payment is accepted through this website.</p></div>
      <div><h2>Visitors</h2><p>Visitor registration is free, so there is nothing to refund. If you can no longer attend, you do not need to do anything.</p></div>
      <div><h2>Contact</h2><p>{site.contact.person}, {site.organiser}: {site.contact.phoneDisplay}.</p></div>
    </LegalPage>
  );
}
