'use client';
import { PortalShell } from '@/components/layout/portal-shell';
import { EMPLOYER_NAV } from '@/config/nav';

export function EmployerShell({ children }: { children: React.ReactNode }) {
  return <PortalShell nav={EMPLOYER_NAV} home="/employer" portal="employer">{children}</PortalShell>;
}
