import 'server-only';
import { notConfigured, statusOf } from './errors';

// Replaces: the simulated outbox written by features/automation/engine.ts (channel EMAIL)
// and the OTP shown on screen by app/api/auth/otp/request in demo mode.

export const EMAIL_ENV = ['EMAIL_PROVIDER', 'EMAIL_API_KEY', 'EMAIL_FROM'] as const;

export interface EmailMessage {
  to: string; subject: string; text: string; html?: string;
  category: 'TRANSACTIONAL' | 'REMINDER' | 'MARKETING';
  /** Marketing mail requires marketing consent and an unsubscribe link; transactional mail does not. */
  unsubscribeUrl?: string;
  idempotencyKey: string;
}
export interface EmailProvider {
  send(message: EmailMessage): Promise<{ providerMessageId: string; acceptedAt: Date }>;
}

export const emailProvider: EmailProvider = {
  async send() { return notConfigured('Transactional email', EMAIL_ENV); },
};
export const emailStatus = () => statusOf('Transactional email', EMAIL_ENV);
