'use client';
import * as React from 'react';
import type { Role } from '@/types';
import { ROLE_LABEL } from '@/config/permissions';

export interface ClientSession { role: Role; userId: string; name: string; email: string; exp: number }
interface Ctx { session: ClientSession | null; loading: boolean; refresh: () => Promise<void>; logout: () => Promise<void> }
const SessionCtx = React.createContext<Ctx>({ session: null, loading: true, refresh: async () => {}, logout: async () => {} });

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = React.useState<ClientSession | null>(null);
  const [loading, setLoading] = React.useState(true);
  const refresh = React.useCallback(async () => {
    try { const r = await fetch('/api/auth/session', { cache: 'no-store' }); const j = await r.json(); setSession(j.session); } catch { setSession(null); }
    setLoading(false);
  }, []);
  React.useEffect(() => { refresh(); }, [refresh]);
  const logout = React.useCallback(async () => { await fetch('/api/auth/logout', { method: 'POST' }); setSession(null); window.location.href = '/login'; }, []);
  return <SessionCtx.Provider value={{ session, loading, refresh, logout }}>{children}</SessionCtx.Provider>;
}
export const useSession = () => React.useContext(SessionCtx);
/** Actor for audit logs written by demo actions. */
export function useActor() {
  const { session } = useSession();
  return React.useMemo(() => ({ name: session?.name ?? 'Unknown', role: session ? ROLE_LABEL[session.role] : 'Unknown' }), [session]);
}

export async function api<T = any>(url: string, body?: unknown, init?: RequestInit): Promise<{ ok: true; data: T } | { ok: false; status: number; code: string; message: string; extra?: any }> {
  try {
    const res = await fetch(url, { method: body !== undefined ? 'POST' : 'GET', headers: body !== undefined && !(body instanceof FormData) ? { 'Content-Type': 'application/json' } : undefined, body: body === undefined ? undefined : body instanceof FormData ? body : JSON.stringify(body), cache: 'no-store', ...init });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) return { ok: false, status: res.status, code: json?.error?.code ?? 'ERROR', message: json?.error?.message ?? 'Something went wrong. Please try again.', extra: json?.error };
    return { ok: true, data: json as T };
  } catch {
    return { ok: false, status: 0, code: 'NETWORK', message: 'Network error. Check your connection and try again.' };
  }
}

/** Asks the server whether the signed-in role may perform an action. Call before any privileged change. */
export async function authorize(module: import('@/types').PermModule, action: import('@/types').PermAction): Promise<{ ok: true } | { ok: false; message: string }> {
  const r = await api('/api/admin/authorize', { module, action });
  return r.ok ? { ok: true } : { ok: false, message: r.message };
}
