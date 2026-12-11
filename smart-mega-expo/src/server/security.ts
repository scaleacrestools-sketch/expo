import "server-only";
import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { isDemoMode } from "@/lib/config";

/** Secrets come from the environment. Demo mode falls back to a throwaway value so the preview runs keyless. */
export function secret(name: "SESSION_SECRET" | "QR_SECRET"): string {
  const v = process.env[name];
  if (v && v.length >= 24) return v;
  if (isDemoMode()) return `demo-only-${name}-not-for-production`;
  throw new Error(`${name} must be set (24+ characters) in live mode.`);
}

export const sign = (payload: string, key: string) => createHmac("sha256", key).update(payload).digest("base64url");
export function safeEqual(a: string, b: string) {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export function hashPassword(password: string, salt = randomBytes(16).toString("hex")) {
  return `scrypt$${salt}$${scryptSync(password, salt, 64).toString("hex")}`;
}
export function verifyPassword(password: string, stored: string) {
  const [algo, salt, hash] = stored.split("$");
  if (algo !== "scrypt" || !salt || !hash) return false;
  return safeEqual(scryptSync(password, salt, 64).toString("hex"), hash);
}

/** Human-friendly, unguessable IDs, e.g. AGR27-7K3M9QX2 */
const ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
export function makeId(prefix: string, len = 8) {
  const bytes = randomBytes(len);
  let s = "";
  for (let i = 0; i < len; i++) s += ALPHABET[bytes[i] % ALPHABET.length];
  return `${prefix}-${s}`;
}

/** QR pass token = registrationId.signature — verifiable offline-safe on the server, useless if forged. */
export const qrToken = (registrationId: string, eventId: string) => `${registrationId}.${sign(`${eventId}:${registrationId}`, secret("QR_SECRET")).slice(0, 22)}`;
export function verifyQrToken(token: string, eventId: string): string | null {
  const i = token.lastIndexOf(".");
  if (i < 1) return null;
  const id = token.slice(0, i);
  return safeEqual(token, qrToken(id, eventId)) ? id : null;
}

/**
 * Fixed-window in-memory rate limiter (per server instance).
 * Adequate as a first line of defence on serverless; pair with platform-level
 * rate limiting or a shared store (e.g. Upstash) for production traffic.
 */
const hits = new Map<string, { n: number; reset: number }>();
export function rateLimit(key: string, limit = 8, windowMs = 60_000) {
  const now = Date.now();
  const h = hits.get(key);
  if (!h || h.reset < now) { hits.set(key, { n: 1, reset: now + windowMs }); return true; }
  h.n += 1;
  if (hits.size > 5000) for (const [k, v] of hits) if (v.reset < now) hits.delete(k);
  return h.n <= limit;
}
export function clientKey(req: Request) {
  return (req.headers.get("x-nf-client-connection-ip") || req.headers.get("x-forwarded-for")?.split(",")[0] || "unknown").trim();
}
