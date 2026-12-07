import type { Metadata } from 'next';
import { LegalPage } from '@/components/funnel/legal-page';
export const metadata: Metadata = { title: 'Terms of Use' };
export default function Terms() {
  return <LegalPage title="Terms of Use" updated="December 2026" sections={[
    { h: 'The assessment', p: ['The Finsckool Finance Career Assessment is a single-attempt online test. Access opens when your payment is verified and remains available for 24 hours. If you start before access expires you receive the full examination duration.'] },
    { h: 'Examination rules', p: [['Take the test yourself, without assistance from another person, device or tool unless one is explicitly permitted.', 'Use a laptop or desktop with a working webcam and microphone, and remain in full screen.', 'Do not copy, record or share assessment questions.', 'Do not switch tabs or applications during the test.'], 'Security events are logged. Repeated or serious events lead to a manual review, which may result in the attempt being approved, a reassessment being offered or, where evidence supports it, the attempt being invalidated. You may appeal any decision.'] },
    { h: 'Results and recommendations', p: ['Scores are calculated on our servers from your answers. Screening categories are provisional internal categories based on one assessment. They are not a universal employer standard and say nothing final about your employability.'] },
    { h: 'Training and placement', p: ['Optional paid training may be recommended based on your assessment performance. You are under no obligation to enrol.', 'Placement assistance means support with preparation and introductions to hiring teams where openings exist. It is not a guarantee of interviews, employment or any particular salary.'] },
    { h: 'Accommodations', p: ['If you need an accessibility accommodation or experience a technical failure during the test, contact support. Verified technical failures are eligible for a reassessment.'] },
  ]} />;
}
