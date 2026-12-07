import 'server-only';

/**
 * Thrown by every production adapter in this folder. The preview build ships the adapter
 * CONTRACTS only: none of them talks to an external system. Route handlers translate this
 * error into HTTP 503 { error: { code: 'ADAPTER_NOT_CONFIGURED' } } (see lib/server/api.ts).
 */
export class AdapterNotConfiguredError extends Error {
  readonly code = 'ADAPTER_NOT_CONFIGURED' as const;
  readonly status = 503 as const;
  constructor(readonly adapter: string, readonly requiredEnv: readonly string[], readonly missingEnv: readonly string[]) {
    super(
      `${adapter} is not configured. Required environment variables: ${requiredEnv.join(', ')}.` +
      (missingEnv.length ? ` Missing: ${missingEnv.join(', ')}.` : ' All are set, but the production implementation of this adapter is not part of the preview build.') +
      ' See services/production/README.md.',
    );
    this.name = 'AdapterNotConfiguredError';
  }
}

/** Names of the required variables that are unset. Values are never read into messages or logs. */
export const missingEnv = (names: readonly string[]) => names.filter((n) => !process.env[n] || process.env[n]!.trim() === '');

/** Every stub method ends here. It never returns. */
export function notConfigured(adapter: string, requiredEnv: readonly string[]): never {
  throw new AdapterNotConfiguredError(adapter, requiredEnv, missingEnv(requiredEnv));
}

export interface AdapterStatus { adapter: string; requiredEnv: readonly string[]; missingEnv: readonly string[]; implemented: false }
export const statusOf = (adapter: string, requiredEnv: readonly string[]): AdapterStatus => ({ adapter, requiredEnv, missingEnv: missingEnv(requiredEnv), implemented: false });
