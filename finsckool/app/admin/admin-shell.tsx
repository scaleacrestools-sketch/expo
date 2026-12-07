'use client';
import { PortalShell } from '@/components/layout/portal-shell';
import { ADMIN_NAV } from '@/config/nav';

/** Client wrapper: the nav config holds icon components, which cannot cross the server-to-client boundary as props. */
export function AdminShell({ children }: { children: React.ReactNode }) {
  return <PortalShell nav={ADMIN_NAV} home="/admin/dashboard" portalLabel="Finsckool Career Accelerator · Admin">{children}</PortalShell>;
}
