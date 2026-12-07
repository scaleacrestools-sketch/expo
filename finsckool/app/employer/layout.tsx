import type { Metadata } from 'next';
import { Suspense } from 'react';
import { PageSkeleton } from '@/components/ui';
import { EmployerShell } from './employer-shell';
export const metadata: Metadata = { title: 'Employer Portal', robots: { index: false, follow: false } };
export default function EmployerLayout({ children }: { children: React.ReactNode }) {
  return <EmployerShell><Suspense fallback={<PageSkeleton />}>{children}</Suspense></EmployerShell>;
}
