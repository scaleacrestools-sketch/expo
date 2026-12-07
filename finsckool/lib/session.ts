import type { Session } from '@/types';
import { signToken, verifyToken } from './token';

export const SESSION_COOKIE = 'fs_session';
export const SESSION_TTL_MS = 8 * 60 * 60 * 1000;

export const createSessionToken = (s: Omit<Session, 'exp'>) => signToken('session', { ...s, exp: Date.now() + SESSION_TTL_MS });
export const readSessionToken = (t?: string | null) => verifyToken<Session>('session', t);

export const sessionCookieOptions = {
  httpOnly: true, sameSite: 'lax' as const, secure: process.env.NODE_ENV === 'production', path: '/', maxAge: SESSION_TTL_MS / 1000,
};
