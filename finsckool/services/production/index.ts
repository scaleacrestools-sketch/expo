import 'server-only';
// Production adapter contracts. Server-only: importing this from a client component fails the build,
// which keeps credentials and provider calls out of the browser bundle.
export * from './errors';
export * from './payments';
export * from './whatsapp';
export * from './email';
export * from './llm';
export * from './storage';
export * from './proctoring-evidence';
export * from './database';

import { databaseStatus, queueStatus } from './database';
import { emailStatus } from './email';
import { llmStatus } from './llm';
import { razorpayStatus } from './payments';
import { proctoringStatus, secureBrowserStatus } from './proctoring-evidence';
import { storageStatus } from './storage';
import { whatsappStatus } from './whatsapp';

/** Names of required variables and which are missing. Never includes a value. Safe to show to a Super Admin. */
export const adapterStatuses = () => [databaseStatus(), queueStatus(), razorpayStatus(), whatsappStatus(), emailStatus(), llmStatus(), storageStatus(), proctoringStatus(), secureBrowserStatus()];
