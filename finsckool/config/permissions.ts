import type { Role } from '@/types';

const ALL_STAFF: Role[] = ['SUPER_ADMIN', 'ADMIN', 'CONTENT_MANAGER', 'ASSESSMENT_MANAGER', 'SECURITY_REVIEWER', 'COUNSELLOR', 'TRAINER', 'PLACEMENT_MANAGER'];
const ADMINS: Role[] = ['SUPER_ADMIN', 'ADMIN'];

/** Admin area sections -> roles allowed. Longest matching prefix wins. Enforced in middleware and in the sidebar. */
export const ADMIN_ROUTE_ROLES: [string, Role[]][] = [
  ['/admin/dashboard', ALL_STAFF],
  ['/admin/analytics', [...ADMINS]],
  ['/admin/students', [...ADMINS, 'COUNSELLOR', 'PLACEMENT_MANAGER', 'ASSESSMENT_MANAGER', 'SECURITY_REVIEWER']],
  ['/admin/crm', [...ADMINS, 'COUNSELLOR']],
  ['/admin/assessments', [...ADMINS, 'ASSESSMENT_MANAGER']],
  ['/admin/question-bank', [...ADMINS, 'ASSESSMENT_MANAGER', 'CONTENT_MANAGER']],
  ['/admin/ai-generator', [...ADMINS, 'ASSESSMENT_MANAGER', 'CONTENT_MANAGER']],
  ['/admin/documents', [...ADMINS, 'ASSESSMENT_MANAGER', 'CONTENT_MANAGER']],
  ['/admin/attempts', [...ADMINS, 'ASSESSMENT_MANAGER', 'SECURITY_REVIEWER']],
  ['/admin/results', [...ADMINS, 'ASSESSMENT_MANAGER', 'COUNSELLOR']],
  ['/admin/proctoring', [...ADMINS, 'SECURITY_REVIEWER']],
  ['/admin/security-reviews', [...ADMINS, 'SECURITY_REVIEWER']],
  ['/admin/counsellors', [...ADMINS, 'COUNSELLOR']],
  ['/admin/enrollments', [...ADMINS, 'COUNSELLOR', 'TRAINER']],
  ['/admin/placements', [...ADMINS, 'PLACEMENT_MANAGER']],
  ['/admin/companies', [...ADMINS, 'PLACEMENT_MANAGER']],
  ['/admin/payments', [...ADMINS]],
  ['/admin/tags', [...ADMINS, 'COUNSELLOR']],
  ['/admin/automation', [...ADMINS]],
  ['/admin/notifications', [...ADMINS, 'COUNSELLOR']],
  ['/admin/cms', [...ADMINS, 'CONTENT_MANAGER']],
  ['/admin/settings', ['SUPER_ADMIN']],
  ['/admin/audit-logs', ['SUPER_ADMIN']],
];

export function rolesForPath(pathname: string): Role[] | null {
  if (pathname.startsWith('/student')) return ['STUDENT'];
  if (pathname.startsWith('/employer')) return ['EMPLOYER', 'SUPER_ADMIN', 'ADMIN', 'PLACEMENT_MANAGER'];
  if (pathname.startsWith('/admin')) {
    const hit = ADMIN_ROUTE_ROLES.filter(([p]) => pathname === p || pathname.startsWith(p + '/') || pathname.startsWith(p))
      .sort((a, b) => b[0].length - a[0].length)[0];
    return hit ? hit[1] : ADMINS;
  }
  return null; // public
}

export function canAccess(role: Role | undefined, pathname: string): boolean {
  const roles = rolesForPath(pathname);
  if (!roles) return true;
  return !!role && roles.includes(role);
}

export function homeFor(role: Role): string {
  if (role === 'STUDENT') return '/student/dashboard';
  if (role === 'EMPLOYER') return '/employer';
  return '/admin/dashboard';
}

export const ROLE_LABEL: Record<Role, string> = {
  SUPER_ADMIN: 'Super Admin', ADMIN: 'Admin', CONTENT_MANAGER: 'Content Manager', ASSESSMENT_MANAGER: 'Assessment Manager',
  SECURITY_REVIEWER: 'Security Reviewer', COUNSELLOR: 'Counsellor', TRAINER: 'Trainer', PLACEMENT_MANAGER: 'Placement Manager',
  EMPLOYER: 'Employer', STUDENT: 'Student',
};
