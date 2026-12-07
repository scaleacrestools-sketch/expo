import type { Metadata } from 'next';
import { ProfessionalStep } from '@/components/funnel/steps';
export const metadata: Metadata = { title: 'Registration: professional background' };
export default function Page() { return <ProfessionalStep />; }
