import type { Application, Student } from '@/types';

export const APPLICATION_STAGES: Application['stage'][] = ['APPLIED', 'SHORTLISTED', 'TECHNICAL', 'HR', 'OFFER', 'JOINED', 'REJECTED'];
export const STAGE_LABEL: Record<Application['stage'], string> = {
  APPLIED: 'Applied', SHORTLISTED: 'Shortlisted', TECHNICAL: 'Technical interview', HR: 'HR interview', OFFER: 'Offer', JOINED: 'Joined', REJECTED: 'Not selected',
};

/** Score band shown to employers instead of the exact percentage. */
export function scoreBand(scorePct?: number): string {
  if (scorePct == null) return 'Not assessed';
  if (scorePct >= 80) return '80% and above';
  if (scorePct >= 60) return '60% to 79%';
  return 'Below 60%';
}

/**
 * The only candidate fields an employer may see. Contact details, compensation, proctoring
 * records and counselling notes are deliberately absent. Production must apply the same
 * projection on the server (never filter in the browser).
 */
export interface EmployerCandidateView {
  id: string; name: string; candidateType: Student['candidateType']; city: string; qualification: string;
  experienceYears?: number; domains: string[]; scoreBand: string;
}
export function employerView(s: Student): EmployerCandidateView {
  return { id: s.id, name: s.name, candidateType: s.candidateType, city: s.city, qualification: s.qualification, experienceYears: s.experienceYears, domains: s.domains, scoreBand: scoreBand(s.scorePct) };
}

/** A candidate is visible to an employer only with explicit consent on both the profile and the application. */
export const canShareWithEmployer = (s: Student | undefined, a: Pick<Application, 'consentToShare'>) => !!s && s.consents.employerSharing && a.consentToShare;
