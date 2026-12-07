import { ok } from '@/lib/server/api';
import { DEMO_MODE } from '@/config/app';
export const dynamic = 'force-dynamic';
export async function GET() { return ok({ status: 'ok', demoMode: DEMO_MODE, time: new Date().toISOString() }); }
