// HMAC-signed, expiring tokens built on Web Crypto so the same code runs in
// Node route handlers and in Edge middleware. Used for sessions, payment orders,
// assessment access grants, attempt snapshots and result receipts.
import { DEMO_MODE } from '@/config/app';

const enc = new TextEncoder();
const dec = new TextDecoder();

function secret(): string {
  const s = process.env.SESSION_SECRET;
  if (s && s.length >= 32) return s;
  if (DEMO_MODE) return 'finsckool-demo-preview-signing-secret-not-for-production';
  throw new Error('SESSION_SECRET (min 32 chars) is required when DEMO_MODE is disabled');
}

const b64u = (buf: ArrayBuffer | Uint8Array) => {
  const bytes = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  let s = ''; for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};
const fromB64u = (s: string) => {
  const bin = atob(s.replace(/-/g, '+').replace(/_/g, '/'));
  const out = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
};

async function key(purpose: string) {
  return crypto.subtle.importKey('raw', enc.encode(`${purpose}:${secret()}`), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
}

/** purpose scopes the key so a token minted for one use can never be replayed as another. */
export async function signToken(purpose: string, payload: object): Promise<string> {
  const body = b64u(enc.encode(JSON.stringify(payload)));
  const sig = await crypto.subtle.sign('HMAC', await key(purpose), enc.encode(body));
  return `${body}.${b64u(sig)}`;
}

export async function verifyToken<T>(purpose: string, token: string | undefined | null): Promise<T | null> {
  if (!token || typeof token !== 'string') return null;
  const [body, sig] = token.split('.');
  if (!body || !sig) return null;
  try {
    const ok = await crypto.subtle.verify('HMAC', await key(purpose), fromB64u(sig), enc.encode(body));
    if (!ok) return null;
    const payload = JSON.parse(dec.decode(fromB64u(body)));
    if (typeof payload.exp === 'number' && Date.now() > payload.exp) return null;
    return payload as T;
  } catch { return null; }
}

export async function hmacHex(secretValue: string, message: string): Promise<string> {
  const k = await crypto.subtle.importKey('raw', enc.encode(secretValue), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = new Uint8Array(await crypto.subtle.sign('HMAC', k, enc.encode(message)));
  return Array.from(sig).map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** Constant-time string comparison for signatures. */
export function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}
