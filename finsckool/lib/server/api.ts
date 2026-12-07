import 'server-only';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import type { PermAction, PermModule, Role, Session } from '@/types';
import { hasPermission } from '@/config/permissions';
import { DEMO_MODE } from '@/config/app';
import { readSessionToken, SESSION_COOKIE } from '@/lib/session';

/** Structured error envelope used by every route: { error: { code, message } } */
export const fail = (status: number, code: string, message: string, extra?: object) =>
  NextResponse.json({ error: { code, message, ...extra } }, { status, headers: { 'Cache-Control': 'no-store' } });
export const ok = <T extends object>(data: T, status = 200) => NextResponse.json(data, { status, headers: { 'Cache-Control': 'no-store' } });

export async function getSession(): Promise<Session | null> {
  const jar = await cookies();
  return readSessionToken(jar.get(SESSION_COOKIE)?.value);
}

export const STAFF: Role[] = ['SUPER_ADMIN', 'ADMIN', 'CONTENT_MANAGER', 'ASSESSMENT_MANAGER', 'SECURITY_REVIEWER', 'COUNSELLOR', 'TRAINER', 'PLACEMENT_MANAGER'];

export async function requireRole(roles: Role[]): Promise<{ session: Session } | { error: NextResponse }> {
  const session = await getSession();
  if (!session) return { error: fail(401, 'UNAUTHENTICATED', 'Sign in to continue.') };
  if (!roles.includes(session.role)) return { error: fail(403, 'FORBIDDEN', 'Your role does not have access to this resource.') };
  return { session };
}

/** Permission check against the built-in role matrix. Use for anything beyond simple role membership. */
export async function requirePermission(module: PermModule, action: PermAction): Promise<{ session: Session } | { error: NextResponse }> {
  const session = await getSession();
  if (!session) return { error: fail(401, 'UNAUTHENTICATED', 'Sign in to continue.') };
  if (!hasPermission(session.role, module, action)) return { error: fail(403, 'FORBIDDEN', `Your role cannot ${action} ${module.replace('_', ' ')}.`) };
  return { session };
}

/** CSRF defence in depth on top of SameSite=Lax cookies: state-changing requests must be same-origin. */
export function sameOrigin(req: Request): boolean {
  const origin = req.headers.get('origin');
  if (!origin) return true;                       // non-browser clients (curl, server-to-server)
  try { return new URL(origin).host === (req.headers.get('x-forwarded-host') || req.headers.get('host')); } catch { return false; }
}

// Best-effort in-memory rate limiter. Serverless instances do not share memory, so
// production must back this with Redis (see docs/SECURITY.md).
const buckets = new Map<string, { n: number; reset: number }>();
export function rateLimit(req: Request, name: string, limit = 30, windowMs = 60_000): NextResponse | null {
  const ip = (req.headers.get('x-nf-client-connection-ip') || req.headers.get('x-forwarded-for') || 'local').split(',')[0].trim();
  const key = `${name}:${ip}`; const now = Date.now();
  const b = buckets.get(key);
  if (!b || now > b.reset) { buckets.set(key, { n: 1, reset: now + windowMs }); if (buckets.size > 5000) buckets.clear(); return null; }
  if (++b.n > limit) return fail(429, 'RATE_LIMITED', 'Too many requests. Please try again shortly.', { retryAfterSec: Math.ceil((b.reset - now) / 1000) });
  return null;
}

export function guard(req: Request, name: string, limit?: number): NextResponse | null {
  if (!sameOrigin(req)) return fail(403, 'CSRF', 'Cross-origin request rejected.');
  return rateLimit(req, name, limit);
}

export const demoOnly = () => (DEMO_MODE ? null : fail(404, 'NOT_AVAILABLE', 'This endpoint exists only in demo mode.'));
export const productionAdapterMissing = (what: string) => fail(503, 'ADAPTER_NOT_CONFIGURED', `${what} is not configured. See docs/DEPLOYMENT.md for the production adapters.`);

export async function readJson<T = any>(req: Request, maxBytes = 512_000): Promise<T | null> {
  try {
    const text = await req.text();
    if (text.length > maxBytes) return null;
    return JSON.parse(text) as T;
  } catch { return null; }
}
