import 'server-only';
import type { AssessmentResult, ExamQuestion, Session } from '@/types';
import { notConfigured, statusOf } from './errors';

// Replaces: services/mock (browser localStorage) and lib/server/state.ts (process memory).
// Implement with Prisma against prisma/schema.prisma. Each method below is ONE database
// transaction; the uniqueness rules are enforced by the schema, not by application checks.

export const DATABASE_ENV = ['DATABASE_URL', 'SESSION_SECRET'] as const;
/** Queue workers (reminders, retries, retention purge) need Redis and run outside Netlify Functions. */
export const QUEUE_ENV = ['REDIS_URL'] as const;

export interface VerifiedPayment { gatewayPaymentId: string; gatewayOrderId: string; amountPaise: number; method?: string; capturedAt: Date; verifiedVia: 'CHECKOUT_CALLBACK' | 'WEBHOOK' }
export interface AccessWindow { accessId: string; start: Date; expiry: Date }
export interface StartedAttempt { attemptId: string; startedAt: Date; deadlineAt: Date; questions: ExamQuestion[] }

export interface PaymentRepository {
  /** Reads the fee from system_settings and inserts orders (unique idempotency_key). */
  createOrder(candidateId: string, purpose: 'ASSESSMENT' | 'TRAINING', idempotencyKey: string): Promise<{ orderId: string; amountPaise: number }>;
  /**
   * Inserts payments (unique gateway_payment_id), marks the order PAID, inserts assessment_access with
   * access_start = capturedAt and enqueues the confirmation messages. A second call for the same
   * payment returns the first grant with duplicate = true and changes nothing.
   */
  applyVerifiedPayment(candidateId: string, payment: VerifiedPayment): Promise<{ duplicate: boolean; access: AccessWindow }>;
  /** Inserts webhook_events (unique provider + event_id). Returns false when the event was already processed. */
  recordWebhook(eventId: string, eventType: string, payload: unknown, signatureValid: boolean): Promise<boolean>;
}

export interface AttemptRepository {
  /**
   * Locks the access row, checks the window and attempts_used, selects the paper, inserts
   * assessment_attempts + attempt_questions + assessment_sessions. The partial unique index
   * (one IN_PROGRESS attempt per student) makes a concurrent second start fail.
   */
  start(candidateId: string, audience: 'FRESHER' | 'PROFESSIONAL', session: Session): Promise<StartedAttempt>;
  /** Upserts student_answers. Rejected after deadline_at plus the network grace period. */
  saveAnswers(attemptId: string, candidateId: string, answers: Record<string, number[]>): Promise<{ savedAt: Date; remainingMs: number }>;
  /** Locks the attempt, scores from question_versions, writes assessment_results and career_reports once. */
  submit(attemptId: string, candidateId: string, answers: Record<string, number[]>, idempotencyKey: string): Promise<{ duplicate: boolean; result: AssessmentResult }>;
  /** Extension or reassessment. Requires a reason; writes audit_logs in the same transaction. */
  grantAccess(input: { candidateId: string; kind: 'EXTENSION' | 'REASSESSMENT'; hours: number; reason: string; grantedBy: string }): Promise<AccessWindow>;
}

export interface AuditRepository {
  /** Append-only insert. There is no update or delete method by design. */
  append(entry: { actorId?: string; actorName: string; actorRole: string; action: string; entity: string; entityId?: string; detail?: string; ipHash?: string }): Promise<void>;
}

const NAME = 'PostgreSQL data layer';
export const paymentRepository: PaymentRepository = {
  async createOrder() { return notConfigured(NAME, DATABASE_ENV); },
  async applyVerifiedPayment() { return notConfigured(NAME, DATABASE_ENV); },
  async recordWebhook() { return notConfigured(NAME, DATABASE_ENV); },
};
export const attemptRepository: AttemptRepository = {
  async start() { return notConfigured(NAME, DATABASE_ENV); },
  async saveAnswers() { return notConfigured(NAME, DATABASE_ENV); },
  async submit() { return notConfigured(NAME, DATABASE_ENV); },
  async grantAccess() { return notConfigured(NAME, DATABASE_ENV); },
};
export const auditRepository: AuditRepository = {
  async append() { return notConfigured(NAME, DATABASE_ENV); },
};
export const databaseStatus = () => statusOf(NAME, DATABASE_ENV);
export const queueStatus = () => statusOf('Background queue workers', QUEUE_ENV);
