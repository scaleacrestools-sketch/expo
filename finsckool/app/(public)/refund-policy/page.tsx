import type { Metadata } from 'next';
import { LegalPage } from '@/components/funnel/legal-page';
import { SUPPORT_EMAIL } from '@/config/app';
export const metadata: Metadata = { title: 'Refund Policy' };
export default function Refund() {
  return <LegalPage title="Refund Policy" updated="December 2026" sections={[
    { h: 'Assessment fee', p: [['You may request a full refund within 24 hours of payment, provided you have not started the assessment.', 'If a technical failure on our side prevents you from completing the assessment, we will offer a reassessment or a refund, at your choice.', 'Once an assessment has been started and submitted, the fee is not refundable.', 'If access expires without an attempt, contact support; genuine cases are reviewed individually.']] },
    { h: 'Failed or duplicate payments', p: ['If money is debited but the payment fails, your bank reverses it automatically, usually within 5–7 working days. Duplicate payments for the same assessment are refunded in full.'] },
    { h: 'How to request a refund', p: [`Write to ${SUPPORT_EMAIL} from your registered email with your Candidate ID and payment reference. Approved refunds are returned to the original payment method.`] },
    { h: 'Training programmes', p: ['Refund terms for optional training programmes are provided separately before enrolment.'] },
  ]} />;
}
