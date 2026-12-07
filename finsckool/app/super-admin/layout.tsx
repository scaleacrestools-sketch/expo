import type { Metadata } from 'next';
import { Suspense } from 'react';
import { PageSkeleton } from '@/components/ui';
import { SuperAdminShell } from './super-admin-shell';
export const metadata: Metadata = { title: 'Business Control', robots: { index: false, follow: false } };
export default function SuperAdminLayout({ children }: { children: React.ReactNode }) {
  return <SuperAdminShell><Suspense fallback={<PageSkeleton />}>{children}</Suspense></SuperAdminShell>;
}
