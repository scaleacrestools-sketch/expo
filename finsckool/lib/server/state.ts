// Process-local state for the stateless preview. On Netlify each function instance has its
// own memory, so these guards are BEST EFFORT in the demo. Production enforces the same
// rules with PostgreSQL unique constraints and transactions (see prisma/schema.prisma).
import 'server-only';
import { IdempotencyStore } from '@/features/payments/razorpay';

const g = globalThis as any;
g.__fsk ??= {
  payments: new IdempotencyStore(),            // gateway payment id -> verification result
  webhooks: new IdempotencyStore(),            // webhook event id -> processing result
  submissions: new IdempotencyStore(),         // attempt id -> result
  usedGrants: new Map<string, string>(),       // access grant nonce -> attempt id
  activeAttempts: new Map<string, { aid: string; deadline: number }>(),   // candidate id -> active attempt
};
export const state = g.__fsk as {
  payments: IdempotencyStore<any>; webhooks: IdempotencyStore<any>; submissions: IdempotencyStore<any>;
  usedGrants: Map<string, string>; activeAttempts: Map<string, { aid: string; deadline: number }>;
};
