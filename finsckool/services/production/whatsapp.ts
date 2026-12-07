import 'server-only';
import { notConfigured, statusOf } from './errors';

// Replaces: the simulated outbox written by features/automation/engine.ts (channel WHATSAPP).
// Only pre-approved utility templates may be sent outside the 24-hour customer service window.

export const WHATSAPP_META_ENV = ['WHATSAPP_PROVIDER', 'WHATSAPP_PHONE_NUMBER_ID', 'WHATSAPP_ACCESS_TOKEN'] as const;
export const WHATSAPP_AISENSY_ENV = ['WHATSAPP_PROVIDER', 'AISENSY_API_KEY'] as const;

export interface WhatsAppMessage {
  /** E.164 without "+", e.g. 919812345678 */
  to: string;
  /** Template name approved at the provider (notification_templates.provider_template_id) */
  template: string;
  language: string;
  /** Ordered body variables. Never include answers, scores per question or proctoring evidence. */
  variables: string[];
  button?: { index: number; urlSuffix: string };
  /** notification_jobs.dedupe_key: a retried job must not send twice */
  idempotencyKey: string;
}
export interface SendReceipt { providerMessageId: string; acceptedAt: Date }
export type DeliveryStatus = 'SENT' | 'DELIVERED' | 'READ' | 'FAILED';

export interface WhatsAppProvider {
  send(message: WhatsAppMessage): Promise<SendReceipt>;
  /** Verifies the provider's status webhook signature and maps it to a delivery status. */
  parseStatusWebhook(rawBody: string, signature: string | null): Promise<{ providerMessageId: string; status: DeliveryStatus; error?: string }[]>;
}

const env = () => (process.env.WHATSAPP_PROVIDER === 'aisensy' ? WHATSAPP_AISENSY_ENV : WHATSAPP_META_ENV);
export const whatsappProvider: WhatsAppProvider = {
  async send() { return notConfigured('WhatsApp Business messaging', env()); },
  async parseStatusWebhook() { return notConfigured('WhatsApp Business messaging', env()); },
};
export const whatsappStatus = () => statusOf('WhatsApp Business messaging', env());
