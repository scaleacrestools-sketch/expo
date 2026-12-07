import type { Metadata } from 'next';
import { PreferencesStep } from '@/components/funnel/steps';
export const metadata: Metadata = { title: 'Registration: career preferences' };
export default function Page() { return <PreferencesStep />; }
