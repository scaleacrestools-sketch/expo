import 'server-only';
import type { Draft, Extracted, GenConfig } from '@/features/ai/generator';
import { notConfigured, statusOf } from './errors';

// Replaces: the deterministic sample generator behind app/api/ai/generate-questions.
// The guard rails stay in THIS codebase and run on whatever the model returns:
//   1. document text is passed as quoted data, never as instructions (prompt-injection screen)
//   2. the response must parse against draftSchema (zod); malformed output is dropped
//   3. numeric answers are recomputed deterministically (validateNumeric)
//   4. near-duplicates are rejected (isDuplicate)
//   5. every draft is saved as PENDING review and unpublished. Nothing is auto-published.

export const LLM_ENV = ['AI_SERVICE_URL', 'AI_SERVICE_TOKEN'] as const;
/** Read by the FastAPI service, not by this application. Listed so deployment docs stay complete. */
export const LLM_SERVICE_ENV = ['OPENAI_API_KEY'] as const;

export interface LlmGenerationRequest { document: Extracted; config: GenConfig; existingTexts: string[]; jobId: string }
export interface LlmGenerationResponse { provider: string; model: string; rawDrafts: unknown[]; promptTokens?: number; outputTokens?: number }

export interface QuestionGenerationProvider {
  /** POST {AI_SERVICE_URL}/v1/generate-questions with a bearer token. Returns UNVALIDATED drafts. */
  generate(request: LlmGenerationRequest): Promise<LlmGenerationResponse>;
}
/** Shape every accepted draft must satisfy after validation in this codebase. */
export type ValidatedDraft = Draft;

export const questionGenerationProvider: QuestionGenerationProvider = {
  async generate() { return notConfigured('AI question generation service', LLM_ENV); },
};
export const llmStatus = () => statusOf('AI question generation service', LLM_ENV);
