import type { Metadata } from 'next';
import { Suspense } from 'react';
import { PageSkeleton } from '@/components/ui';
import { StudentShell } from './student-shell';
export const metadata: Metadata = { title: 'Student Portal', robots: { index: false, follow: false } };
export default function StudentLayout({ children }: { children: React.ReactNode }) {
  return <StudentShell><Suspense fallback={<PageSkeleton />}>{children}</Suspense></StudentShell>;
}
