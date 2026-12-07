'use client';
import { PortalShell } from '@/components/layout/portal-shell';
import { ADMIN_NAV } from '@/config/nav';

/** Admin Operations Portal shell. A client wrapper because the nav config holds icon components. */
export function AdminShell({ children }: { children: React.ReactNode }) {
  return <PortalShell nav={ADMIN_NAV} home="/admin/dashboard" portal="admin">{children}</PortalShell>;
}
