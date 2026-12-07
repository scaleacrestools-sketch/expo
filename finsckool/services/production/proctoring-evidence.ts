import 'server-only';
import type { Severity } from '@/types';
import { notConfigured, statusOf } from './errors';
import { STORAGE_ENV } from './storage';

// Replaces: clearly labelled SAMPLE proctoring events in the demo data and the
// "persisted: browser-demo" acknowledgement of app/api/proctoring/events.
//
// What this can and cannot do, stated plainly:
//  - Browser JavaScript can observe tab visibility, focus, full screen exit, paste and copy
//    attempts, and can capture webcam frames with consent. It CANNOT reliably block
//    operating-system screenshots, screen recording, a second device or remote-control tools.
//  - Lockdown requires a native secure browser. Safe Exam Browser support means verifying the
//    Config Key / Browser Exam Key request hashes on the server (SEB_CONFIG_KEYS). There is no
//    in-page API that makes a normal browser secure.
//  - AI analysis output is a signal for a human reviewer. It never decides an outcome.

export const EVIDENCE_ENV = [...STORAGE_ENV, 'DATABASE_URL'] as const;
export const SEB_ENV = ['SEB_CONFIG_KEYS'] as const;

export interface EvidenceInput { attemptId: string; eventId?: string; kind: 'WEBCAM_SNAPSHOT' | 'AUDIO_LEVEL_CLIP' | 'SCREEN_SNAPSHOT'; body: Uint8Array; capturedAt: Date }
export interface AiSignal { type: string; severity: Severity; confidence: number; detail: string }

export interface ProctoringEvidenceStore {
  /** Stores evidence in the private bucket with delete_after = captured_at + configured retention. */
  save(input: EvidenceInput): Promise<{ evidenceId: string; deleteAfter: Date }>;
  /** Signed URL for an authorised security reviewer. Access is written to the audit log. */
  reviewUrl(evidenceId: string, reviewerId: string): Promise<{ url: string; expiresAt: Date }>;
  /** Scheduled job: deletes objects past retention and stamps deleted_at. Runs on a worker, not in a Netlify Function. */
  purgeExpired(now: Date): Promise<{ deleted: number }>;
}
export interface ProctoringAnalyzer {
  /** Optional vision or audio analysis. Returns advisory signals only. */
  analyze(evidenceId: string): Promise<AiSignal[]>;
}
export interface SecureBrowserVerifier {
  /** Compares the X-SafeExamBrowser-ConfigKeyHash header with sha256(url + configKey) for each accepted key. */
  verifyRequest(url: string, configKeyHashHeader: string | null): boolean;
}

export const proctoringEvidenceStore: ProctoringEvidenceStore = {
  async save() { return notConfigured('Proctoring evidence store', EVIDENCE_ENV); },
  async reviewUrl() { return notConfigured('Proctoring evidence store', EVIDENCE_ENV); },
  async purgeExpired() { return notConfigured('Proctoring evidence store', EVIDENCE_ENV); },
};
export const proctoringAnalyzer: ProctoringAnalyzer = {
  async analyze() { return notConfigured('AI-assisted proctoring analysis', ['AI_SERVICE_URL', 'AI_SERVICE_TOKEN']); },
};
export const secureBrowserVerifier: SecureBrowserVerifier = {
  verifyRequest() { return notConfigured('Safe Exam Browser verification', SEB_ENV); },
};
export const proctoringStatus = () => statusOf('Proctoring evidence store', EVIDENCE_ENV);
export const secureBrowserStatus = () => statusOf('Safe Exam Browser verification', SEB_ENV);
