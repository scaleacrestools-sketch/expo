import 'server-only';
import { notConfigured, statusOf } from './errors';

// Replaces: in-memory processing in app/api/documents/extract (the preview does not retain
// uploads) and the absence of resume, report and evidence files in the demo.

export const STORAGE_ENV = ['S3_ENDPOINT', 'S3_BUCKET', 'S3_ACCESS_KEY_ID', 'S3_SECRET_ACCESS_KEY'] as const;

export type ObjectClass = 'uploaded-document' | 'career-report' | 'resume' | 'proctoring-evidence';
export interface PutObjectInput { class: ObjectClass; key: string; body: Uint8Array; contentType: string; sha256: string }
export interface ScanResult { clean: boolean; engine: string; signature?: string }

export interface PrivateObjectStorage {
  /** The bucket is private. Objects are never public and never served from the web origin. */
  put(input: PutObjectInput): Promise<{ key: string; sizeBytes: number }>;
  /** Short-lived signed GET URL (default 5 minutes), issued only after an authorisation check. */
  signedUrl(key: string, expiresInSec?: number): Promise<{ url: string; expiresAt: Date }>;
  delete(key: string): Promise<void>;
  /** Malware scan hook. Uploads stay QUARANTINED until this returns clean. */
  scan(key: string): Promise<ScanResult>;
}

export const privateStorage: PrivateObjectStorage = {
  async put() { return notConfigured('Private object storage', STORAGE_ENV); },
  async signedUrl() { return notConfigured('Private object storage', STORAGE_ENV); },
  async delete() { return notConfigured('Private object storage', STORAGE_ENV); },
  async scan() { return notConfigured('Private object storage and malware scanning', STORAGE_ENV); },
};
export const storageStatus = () => statusOf('Private object storage', STORAGE_ENV);
