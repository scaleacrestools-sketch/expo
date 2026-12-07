'use client';
import { PortalShell } from '@/components/layout/portal-shell';
import { EMPLOYER_NAV } from '@/config/nav';

/** Client wrapper: the nav config holds icon components, which cannot cross the server/client boundary as props. */
export function EmployerShell({ children }: { children: React.ReactNode }) {
  return <PortalShell nav={EMPLOYER_NAV} home="/employer" portalLabel="Finsckool Career Accelerator · Employer Portal">{children}</PortalShell>;
}
