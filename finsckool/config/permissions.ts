import type { PermAction, PermMatrix, PermModule, Role } from '@/types';

const OPS_STAFF: Role[] = ['ADMIN', 'CONTENT_MANAGER', 'ASSESSMENT_MANAGER', 'SECURITY_REVIEWER', 'COUNSELLOR', 'TRAINER', 'PLACEMENT_MANAGER'];
const ALL_STAFF: Role[] = ['SUPER_ADMIN', ...OPS_STAFF];
const ADMINS: Role[] = ['SUPER_ADMIN', 'ADMIN'];

/**
 * Admin Operations Portal: section -> roles allowed. Longest matching prefix wins.
 * Enforced by middleware on the server and mirrored in the sidebar.
 * Organisation-level finance, employee management, integrations and audit live under /super-admin only.
 */
export const ADMIN_ROUTE_ROLES: [string, Role[]][] = [
  ['/admin/dashboard', ALL_STAFF],
  ['/admin/activity', ALL_STAFF],
  ['/admin/profile', ALL_STAFF],
  ['/admin/candidates', [...ADMINS, 'COUNSELLOR', 'PLACEMENT_MANAGER', 'ASSESSMENT_MANAGER', 'SECURITY_REVIEWER']],
  ['/admin/assessments', [...ADMINS, 'ASSESSMENT_MANAGER']],
  ['/admin/assessment-builder', [...ADMINS, 'ASSESSMENT_MANAGER']],
  ['/admin/question-bank', [...ADMINS, 'ASSESSMENT_MANAGER', 'CONTENT_MANAGER']],
  ['/admin/ai-generator', [...ADMINS, 'ASSESSMENT_MANAGER', 'CONTENT_MANAGER']],
  ['/admin/documents', [...ADMINS, 'ASSESSMENT_MANAGER', 'CONTENT_MANAGER']],
  ['/admin/attempts', [...ADMINS, 'ASSESSMENT_MANAGER', 'SECURITY_REVIEWER']],
  ['/admin/results', [...ADMINS, 'ASSESSMENT_MANAGER', 'COUNSELLOR']],
  ['/admin/proctoring', [...ADMINS, 'SECURITY_REVIEWER']],
  ['/admin/security-reviews', [...ADMINS, 'SECURITY_REVIEWER']],
  ['/admin/crm', [...ADMINS, 'COUNSELLOR']],
  ['/admin/counselling', [...ADMINS, 'COUNSELLOR']],
  ['/admin/training', [...ADMINS, 'COUNSELLOR', 'TRAINER']],
  ['/admin/placements', [...ADMINS, 'PLACEMENT_MANAGER']],
  ['/admin/companies', [...ADMINS, 'PLACEMENT_MANAGER']],
  ['/admin/tags', [...ADMINS, 'COUNSELLOR']],
  ['/admin/notifications', [...ADMINS, 'COUNSELLOR']],
];

export function rolesForPath(pathname: string): Role[] | null {
  if (pathname.startsWith('/student')) return ['STUDENT'];
  if (pathname.startsWith('/employer')) return ['EMPLOYER', 'SUPER_ADMIN', 'ADMIN', 'PLACEMENT_MANAGER'];
  // The Super Admin Business Management Portal is closed to every other role, including Admin.
  if (pathname.startsWith('/super-admin')) return ['SUPER_ADMIN'];
  if (pathname.startsWith('/admin')) {
    const hit = ADMIN_ROUTE_ROLES.filter(([p]) => pathname === p || pathname.startsWith(p + '/'))
      .sort((a, b) => b[0].length - a[0].length)[0];
    return hit ? hit[1] : ADMINS;
  }
  return null; // public funnel
}

export function canAccess(role: Role | undefined, pathname: string): boolean {
  const roles = rolesForPath(pathname);
  if (!roles) return true;
  return !!role && roles.includes(role);
}

export function homeFor(role: Role): string {
  if (role === 'STUDENT') return '/student/dashboard';
  if (role === 'EMPLOYER') return '/employer';
  if (role === 'SUPER_ADMIN') return '/super-admin/dashboard';
  return '/admin/dashboard';
}

export const ROLE_LABEL: Record<Role, string> = {
  SUPER_ADMIN: 'Super Admin', ADMIN: 'Admin', CONTENT_MANAGER: 'Content Manager', ASSESSMENT_MANAGER: 'Assessment Manager',
  SECURITY_REVIEWER: 'Security Reviewer', COUNSELLOR: 'Counsellor', TRAINER: 'Trainer', PLACEMENT_MANAGER: 'Placement Manager',
  EMPLOYER: 'Employer', STUDENT: 'Student',
};

export const ROLE_DESCRIPTION: Record<Role, string> = {
  SUPER_ADMIN: 'Organisation-wide control: people, roles, finance, products, integrations, audit and security.',
  ADMIN: 'Runs daily operations across candidates, assessments, security review, counselling and CRM.',
  CONTENT_MANAGER: 'Maintains the question bank, source documents and generated drafts.',
  ASSESSMENT_MANAGER: 'Configures assessments and manages questions, attempts and results.',
  SECURITY_REVIEWER: 'Reviews examination security events and decides on flagged attempts.',
  COUNSELLOR: 'Works assigned candidates: counselling sessions, follow-ups and CRM.',
  TRAINER: 'Tracks training candidates and their progress.',
  PLACEMENT_MANAGER: 'Manages placement candidates, openings and employers.',
  EMPLOYER: 'Sees only candidates who consented to be shared for an opening.',
  STUDENT: 'Sees only their own account, payments, assessment and reports.',
};

export const MODULE_LABEL: Record<PermModule, string> = {
  candidates: 'Candidates', assessments: 'Assessments', questions: 'Questions', payments: 'Payments', refunds: 'Refunds',
  security_evidence: 'Security evidence', crm: 'CRM', reports: 'Reports', settings: 'Settings', integrations: 'Integrations', employees: 'Employee management',
};
export const ACTION_LABEL: Record<PermAction, string> = { view: 'View', create: 'Create', edit: 'Edit', approve: 'Approve', delete: 'Delete', export: 'Export', assign: 'Assign', configure: 'Configure' };

const ALL: PermAction[] = ['view', 'create', 'edit', 'approve', 'delete', 'export', 'assign', 'configure'];
/** Built-in role permissions. API routes check these on the server (see lib/server/api.ts requirePermission). */
export const BUILTIN_PERMISSIONS: Record<Role, PermMatrix> = {
  SUPER_ADMIN: { candidates: ALL, assessments: ALL, questions: ALL, payments: ALL, refunds: ALL, security_evidence: ALL, crm: ALL, reports: ALL, settings: ALL, integrations: ALL, employees: ALL },
  ADMIN: {
    candidates: ['view', 'create', 'edit', 'export', 'assign'], assessments: ['view', 'create', 'edit', 'approve'], questions: ['view', 'create', 'edit', 'approve', 'delete', 'export'],
    payments: ['view'], security_evidence: ['view', 'approve'], crm: ['view', 'create', 'edit', 'assign', 'export'], reports: ['view', 'approve', 'export'],
  },
  CONTENT_MANAGER: { questions: ['view', 'create', 'edit'] },
  ASSESSMENT_MANAGER: { candidates: ['view'], assessments: ['view', 'create', 'edit', 'approve'], questions: ['view', 'create', 'edit', 'approve', 'export'], reports: ['view'] },
  SECURITY_REVIEWER: { candidates: ['view'], security_evidence: ['view', 'approve'], reports: ['view'] },
  COUNSELLOR: { candidates: ['view', 'edit'], crm: ['view', 'create', 'edit'], reports: ['view'] },
  TRAINER: { candidates: ['view'], reports: ['view'] },
  PLACEMENT_MANAGER: { candidates: ['view', 'edit'], crm: ['view', 'edit'], reports: ['view'] },
  EMPLOYER: {},
  STUDENT: {},
};
export const hasPermission = (role: Role | undefined, module: PermModule, action: PermAction, matrix?: PermMatrix): boolean =>
  !!role && !!(matrix ?? BUILTIN_PERMISSIONS[role])[module]?.includes(action);
