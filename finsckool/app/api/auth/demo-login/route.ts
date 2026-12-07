import { z } from 'zod';
import { cookies } from 'next/headers';
import { demoOnly, fail, guard, ok, readJson } from '@/lib/server/api';
import { createSessionToken, SESSION_COOKIE, sessionCookieOptions } from '@/lib/session';
import { homeFor } from '@/config/permissions';
import type { Role } from '@/types';

// PREVIEW ONLY. This route returns 404 when NEXT_PUBLIC_DEMO_MODE=false, so it is
// not an authentication bypass in production builds.
const STAFF_ACCOUNTS: Partial<Record<Role, { userId: string; name: string; email: string }>> = {
  SUPER_ADMIN: { userId: 'staff_super', name: 'Demo Super Admin', email: 'superadmin@demo.finsckool.test' },
  ADMIN: { userId: 'staff_admin', name: 'Demo Admin', email: 'admin@demo.finsckool.test' },
  COUNSELLOR: { userId: 'c_1', name: 'Demo Counsellor', email: 'counsellor@demo.finsckool.test' },
  PLACEMENT_MANAGER: { userId: 'staff_placement', name: 'Demo Placement Manager', email: 'placements@demo.finsckool.test' },
  EMPLOYER: { userId: 'co_1', name: 'Demo Employer', email: 'hr@demo-employer.test' },
  CONTENT_MANAGER: { userId: 'staff_content', name: 'Demo Content Manager', email: 'content@demo.finsckool.test' },
  ASSESSMENT_MANAGER: { userId: 'staff_assess', name: 'Demo Assessment Manager', email: 'assessments@demo.finsckool.test' },
  SECURITY_REVIEWER: { userId: 'staff_security', name: 'Demo Security Reviewer', email: 'security@demo.finsckool.test' },
  TRAINER: { userId: 'staff_trainer', name: 'Demo Trainer', email: 'trainer@demo.finsckool.test' },
};
const body = z.object({
  role: z.enum(['SUPER_ADMIN', 'ADMIN', 'CONTENT_MANAGER', 'ASSESSMENT_MANAGER', 'SECURITY_REVIEWER', 'COUNSELLOR', 'TRAINER', 'PLACEMENT_MANAGER', 'EMPLOYER', 'STUDENT']),
  student: z.object({ id: z.string().regex(/^FSK-[A-Z0-9-]{4,20}$/), name: z.string().min(1).max(80), email: z.string().email() }).optional(),
});

export async function POST(req: Request) {
  const off = demoOnly(); if (off) return off;
  const g = guard(req, 'demo-login', 60); if (g) return g;
  const parsed = body.safeParse(await readJson(req));
  if (!parsed.success) return fail(400, 'INVALID_REQUEST', 'Invalid demo login request.');
  const { role, student } = parsed.data;
  let who = STAFF_ACCOUNTS[role];
  if (role === 'STUDENT') {
    if (!student) return fail(400, 'INVALID_REQUEST', 'Choose a demo candidate.');
    who = { userId: student.id, name: student.name, email: student.email };
  }
  if (!who) return fail(400, 'INVALID_REQUEST', 'Unknown demo role.');
  const token = await createSessionToken({ role, ...who });
  (await cookies()).set(SESSION_COOKIE, token, sessionCookieOptions);
  return ok({ role, name: who.name, userId: who.userId, redirect: homeFor(role) });
}
