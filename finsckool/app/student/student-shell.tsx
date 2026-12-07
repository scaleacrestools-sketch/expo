'use client';
import { usePathname } from 'next/navigation';
import { PortalShell } from '@/components/layout/portal-shell';
import { STUDENT_NAV } from '@/config/nav';

/** The live examination runs without portal navigation so the candidate cannot wander off mid-test. */
export function StudentShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  if (pathname.startsWith('/student/assessment/exam')) return <>{children}</>;
  return <PortalShell nav={STUDENT_NAV} home="/student/dashboard" portalLabel="Finsckool Career Accelerator · Student Portal">{children}</PortalShell>;
}
