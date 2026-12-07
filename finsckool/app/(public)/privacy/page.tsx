import type { Metadata } from 'next';
import { LegalPage } from '@/components/funnel/legal-page';
import { SUPPORT_EMAIL } from '@/config/app';
export const metadata: Metadata = { title: 'Privacy Policy' };
export default function Privacy() {
  return <LegalPage title="Privacy Policy" updated="December 2026" sections={[
    { h: 'What we collect', p: ['We collect only what is needed to run the assessment and support your career planning:', ['Identity and contact details: name, email, WhatsApp number, city and state.', 'Education and work details you choose to provide, including optional current and expected CTC.', 'Assessment data: your answers, timings, scores and the resulting report.', 'Proctoring data during the test: webcam and microphone status, and browser security events such as tab switches, loss of focus and leaving full screen.', 'Payment references from the payment gateway. We never see or store card numbers or UPI PINs.', 'Campaign parameters (such as utm_source) that tell us how you found us.']] },
    { h: 'Why webcam and microphone monitoring is used', p: ['Monitoring exists for one purpose: to keep the assessment fair for every candidate. Camera and microphone access is requested only after we explain why and you consent, and a recording indicator is shown throughout the test. Monitoring stops when you submit.'] },
    { h: 'How flags are handled', p: ['Automated flags are signals, not conclusions. A flag never fails a candidate by itself. Flagged attempts are reviewed by an authorised person, and you can appeal or report a technical failure from your dashboard.'] },
    { h: 'Who can access your data', p: [['Authorised Finsckool staff, limited by role (for example, only security reviewers see proctoring evidence).', 'Employers, only if you give explicit consent to share your profile for a specific opportunity.', 'Service providers that process data on our behalf (payment gateway, messaging, hosting) under contract.'], 'We do not sell personal data. Assessment answers, proctoring evidence and individual skill-gap reports are never sent to advertising platforms.'] },
    { h: 'How long we keep it', p: ['Proctoring evidence is retained for a configurable period (90 days by default) and then deleted. Reports are retained so you can access them, for up to 24 months by default. You can ask for earlier deletion.'] },
    { h: 'How recommendations are generated', p: ['Recommendations are produced from your actual assessment results together with the profile information you provided. Based on your performance, optional paid training may be recommended. Scores are never altered to recommend training.'] },
    { h: 'Your choices', p: [`You can request access, correction or deletion of your data, withdraw marketing consent, or ask for a human review of any decision by writing to ${SUPPORT_EMAIL}. Transactional messages about your assessment are sent regardless of marketing consent.`] },
  ]} />;
}
