import type { Metadata } from 'next';
import { Landing } from '@/components/landing/landing';
export const metadata: Metadata = { title: 'Finance Career Assessment', alternates: { canonical: '/' } };
// Campaign landing URL (/assessment?utm_source=...). Same content as the home page; attribution is captured client-side.
export default function AssessmentLanding() { return <Landing />; }
