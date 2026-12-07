import type { Metadata } from 'next';
import { RegisterShell } from '@/components/funnel/register-shell';
export const metadata: Metadata = { title: 'Candidate registration', description: 'Register for the Finsckool Finance Career Assessment.' };
export default function RegisterLayout({ children }: { children: React.ReactNode }) { return <RegisterShell>{children}</RegisterShell>; }
