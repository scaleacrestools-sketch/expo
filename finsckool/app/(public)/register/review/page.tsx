import type { Metadata } from 'next';
import { ReviewStep } from '@/components/funnel/steps';
export const metadata: Metadata = { title: 'Registration: review and payment' };
export default function Page() { return <ReviewStep />; }
