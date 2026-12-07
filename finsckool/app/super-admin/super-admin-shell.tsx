'use client';
import { PortalShell } from '@/components/layout/portal-shell';
import { SUPER_ADMIN_NAV } from '@/config/nav';

/** Super Admin Business Management Portal shell. Separate navigation, separate responsibilities, charcoal rail. */
export function SuperAdminShell({ children }: { children: React.ReactNode }) {
  return <PortalShell nav={SUPER_ADMIN_NAV} home="/super-admin/dashboard" portal="super">{children}</PortalShell>;
}
