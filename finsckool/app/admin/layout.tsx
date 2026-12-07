import type { Metadata } from 'next';
import { Suspense } from 'react';
import { PageSkeleton } from '@/components/ui';
import { AdminShell } from './admin-shell';
export const metadata: Metadata = { title: 'Admin', robots: { index: false, follow: false } };
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <AdminShell><Suspense fallback={<PageSkeleton />}>{children}</Suspense></AdminShell>;
}
