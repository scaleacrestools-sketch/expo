import { ok } from '@/lib/server/api';
export const dynamic = 'force-dynamic';
// Server clock used by the examination timer; the browser clock is never trusted.
export async function GET() { return ok({ now: Date.now() }); }
