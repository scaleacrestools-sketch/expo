import type { Metadata } from 'next';
import { PersonalStep } from '@/components/funnel/steps';
export const metadata: Metadata = { title: 'Registration: personal details' };
export default function Page() { return <PersonalStep />; }
