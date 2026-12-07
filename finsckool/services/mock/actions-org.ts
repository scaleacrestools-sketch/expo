'use client';
// Demo data service actions for organisation-level records: companies, job openings, staff users,
// website content and system settings. Browser-side stand-ins for the production endpoints
// under /api/placements and /api/settings (see docs/API.md).
import type { Company, Job, Role, Settings, StaffUser } from '@/types';
import { uid } from '@/lib/utils';
import { mutate } from './store';
import { audit, type Actor } from './actions';

export function saveCompany(input: Omit<Company, 'id' | 'sample'> & { id?: string }, actor: Actor): string {
  const id = input.id ?? uid('co');
  mutate((d) => {
    const existing = d.companies.find((c) => c.id === id);
    if (existing) Object.assign(existing, input, { id });
    else d.companies.unshift({ ...input, id, sample: false });
    audit(d, actor, existing ? 'COMPANY_UPDATED' : 'COMPANY_CREATED', 'companies', id, input.name);
  });
  return id;
}

export function saveJob(input: Omit<Job, 'id'> & { id?: string }, actor: Actor): string {
  const id = input.id ?? uid('job');
  mutate((d) => {
    const existing = d.jobs.find((j) => j.id === id);
    if (existing) Object.assign(existing, input, { id });
    else d.jobs.unshift({ ...input, id });
    audit(d, actor, existing ? 'JOB_UPDATED' : 'JOB_CREATED', 'job_openings', id, input.title);
  });
  return id;
}

export function setJobStatus(jobId: string, status: Job['status'], actor: Actor) {
  mutate((d) => {
    const j = d.jobs.find((x) => x.id === jobId); if (!j || j.status === status) return;
    j.status = status;
    audit(d, actor, 'JOB_STATUS_CHANGED', 'job_openings', jobId, `${j.title}: ${status}`);
  });
}

export function saveBranding(branding: Settings['branding'], actor: Actor) {
  mutate((d) => { d.settings.branding = branding; audit(d, actor, 'BRANDING_UPDATED', 'system_settings', 'branding', 'Branding updated'); });
}

export function savePaymentSettings(patch: Partial<Settings['payment']>, actor: Actor) {
  mutate((d) => {
    const before = d.settings.payment;
    d.settings.payment = { ...before, ...patch };
    const changes = (Object.keys(patch) as (keyof Settings['payment'])[]).filter((k) => before[k] !== patch[k]).map((k) => `${k}: ${before[k] ?? 'not set'} to ${patch[k] ?? 'not set'}`);
    audit(d, actor, 'PAYMENT_SETTINGS_UPDATED', 'system_settings', 'payment', changes.join('; ') || 'No change');
  });
}

export function savePrivacySettings(privacy: Partial<Settings['privacy']>, proctoringRetentionDays: number | undefined, actor: Actor) {
  mutate((d) => {
    d.settings.privacy = { ...d.settings.privacy, ...privacy };
    if (proctoringRetentionDays != null) d.settings.proctoring.retentionDays = proctoringRetentionDays;
    audit(d, actor, 'PRIVACY_SETTINGS_UPDATED', 'system_settings', 'privacy', `Evidence ${d.settings.privacy.evidenceRetentionDays} days; reports ${d.settings.privacy.reportRetentionDays} days`);
  });
}

export function saveStaff(input: { id?: string; name: string; email: string; role: Role; mfa: boolean }, actor: Actor): { ok: boolean; reason?: string } {
  let result: { ok: boolean; reason?: string } = { ok: true };
  mutate((d) => {
    const email = input.email.trim().toLowerCase();
    if (d.staff.some((s) => s.email.toLowerCase() === email && s.id !== input.id)) { result = { ok: false, reason: 'A user with this email already exists.' }; return; }
    const existing = input.id ? d.staff.find((s) => s.id === input.id) : undefined;
    if (existing) {
      const before = existing.role;
      if (before === 'SUPER_ADMIN' && input.role !== 'SUPER_ADMIN' && d.staff.filter((s) => s.role === 'SUPER_ADMIN' && s.active).length <= 1) { result = { ok: false, reason: 'At least one active Super Admin is required.' }; return; }
      Object.assign(existing, { name: input.name.trim(), email, role: input.role, mfa: input.mfa });
      audit(d, actor, before !== input.role ? 'USER_ROLE_CHANGED' : 'USER_UPDATED', 'users', existing.id, before !== input.role ? `${existing.email}: ${before} to ${input.role}` : existing.email);
    } else {
      const user: StaffUser = { id: uid('staff'), name: input.name.trim(), email, role: input.role, active: true, mfa: input.mfa };
      d.staff.push(user);
      audit(d, actor, 'USER_INVITED', 'users', user.id, `${email} as ${input.role}`);
    }
  });
  return result;
}

export function setStaffActive(id: string, active: boolean, actor: Actor): { ok: boolean; reason?: string } {
  let result: { ok: boolean; reason?: string } = { ok: true };
  mutate((d) => {
    const u = d.staff.find((s) => s.id === id); if (!u) return;
    if (!active && u.role === 'SUPER_ADMIN' && d.staff.filter((s) => s.role === 'SUPER_ADMIN' && s.active).length <= 1) { result = { ok: false, reason: 'At least one active Super Admin is required.' }; return; }
    u.active = active;
    audit(d, actor, active ? 'USER_REACTIVATED' : 'USER_DEACTIVATED', 'users', id, u.email);
  });
  return result;
}
