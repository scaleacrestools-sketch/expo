import 'server-only';
import { DEMO_MODE } from '@/config/app';

export interface IntegrationEnv { key: string; label: string; purpose: string; vars: { name: string; set: boolean; public?: boolean; optional?: boolean }[]; configured: boolean; simulatedInDemo: boolean; demoBehaviour: string; production: string }
export interface EnvStatus { demoMode: boolean; sessionSecret: boolean; database: boolean; redis: boolean; appUrl: boolean; integrations: IntegrationEnv[] }

const has = (name: string) => !!process.env[name]?.trim();

/**
 * Reports only whether each variable is present. Values are never read into the response,
 * so no secret can reach the browser through this page.
 */
export function readEnvStatus(): EnvStatus {
  const def = (key: string, label: string, purpose: string, names: (string | [string, 'public' | 'optional'])[], simulatedInDemo: boolean, demoBehaviour: string, production: string): IntegrationEnv => {
    const vars = names.map((n) => { const [name, flag] = typeof n === 'string' ? [n, undefined] : n; return { name, set: has(name), public: flag === 'public' || name.startsWith('NEXT_PUBLIC_'), optional: flag === 'optional' }; });
    return { key, label, purpose, vars, configured: vars.filter((v) => !v.optional).every((v) => v.set), simulatedInDemo, demoBehaviour, production };
  };
  return {
    demoMode: DEMO_MODE, sessionSecret: has('SESSION_SECRET'), database: has('DATABASE_URL'), redis: has('REDIS_URL'), appUrl: has('NEXT_PUBLIC_APP_URL'),
    integrations: [
      def('razorpay', 'Razorpay', 'Assessment fee collection, server-side signature verification and webhooks.', ['NEXT_PUBLIC_RAZORPAY_KEY_ID', 'RAZORPAY_KEY_SECRET', 'RAZORPAY_WEBHOOK_SECRET'], true,
        'Checkout is simulated. No money moves. Signatures are still created and verified on the server with a demo secret.', 'Add live keys, register the webhook URL /api/webhooks/razorpay and run an end-to-end payment before launch.'),
      def('whatsapp', 'WhatsApp provider', 'Transactional and reminder messages through Meta Cloud API or AiSensy.', ['WHATSAPP_PROVIDER', 'WHATSAPP_PHONE_NUMBER_ID', 'WHATSAPP_ACCESS_TOKEN', ['AISENSY_API_KEY', 'optional']], true,
        'Messages are written to the notification outbox only. Nothing is sent to a phone.', 'Needs provider credentials and utility templates approved by Meta.'),
      def('email', 'Transactional email', 'Receipts, access confirmations and report notifications.', ['EMAIL_PROVIDER', 'EMAIL_API_KEY', 'EMAIL_FROM'], true,
        'Emails are written to the notification outbox only. Nothing is sent.', 'Needs a provider key and a verified sending domain.'),
      def('ai', 'AI provider', 'Question drafting from uploaded documents. Drafts always need human approval.', ['AI_SERVICE_URL', 'AI_SERVICE_TOKEN', ['OPENAI_API_KEY', 'optional']], true,
        'Deterministic sample generators produce the drafts. No external model is called.', 'Deploy the generation service and set its URL and token. Keep the review step mandatory.'),
      def('seb', 'Safe Exam Browser', 'Locked-down examination client verified by Config Key on the server.', ['SEB_CONFIG_KEYS'], false,
        'Not active. The examination runs in a normal browser with browser-level event detection only.', 'Needs the native client on candidate devices and Config Key hashes set here. A web page cannot enforce this alone.'),
      def('analytics', 'Analytics and ad platforms', 'Funnel events for Meta, Google and LinkedIn. Only funnel stage events are sent.', ['NEXT_PUBLIC_META_PIXEL_ID', 'META_CAPI_ACCESS_TOKEN', 'NEXT_PUBLIC_GA4_MEASUREMENT_ID', ['NEXT_PUBLIC_GOOGLE_ADS_ID', 'optional'], ['NEXT_PUBLIC_LINKEDIN_PARTNER_ID', 'optional']], true,
        'Events are recorded in the local tracking log with dedupe keys. Nothing is sent to an ad platform.', 'Answers, scores, webcam evidence and skill-gap reports are never included in any event.'),
      def('storage', 'Private object storage', 'Uploaded documents and proctoring evidence.', ['S3_ENDPOINT', 'S3_BUCKET', 'S3_ACCESS_KEY_ID', 'S3_SECRET_ACCESS_KEY'], true,
        'Uploads are processed in memory and not retained.', 'Use a private bucket with short-lived signed URLs.'),
      def('crm', 'CRM and LMS sync', 'ScaleTrack CRM and Learnyst enrolment sync.', ['SCALETRACK_API_URL', 'SCALETRACK_API_KEY', 'LEARNYST_API_KEY'], false,
        'Not active. Candidate stages are managed inside this platform.', 'Adapter interfaces exist. Needs API credentials and field mapping.'),
    ],
  };
}
