import { NextResponse } from "next/server";
import { z } from "zod";
import { fail } from "@/server/api";
import { can, getSession } from "@/server/auth";
import { getStore } from "@/server/store";
import { makeId, verifyQrToken } from "@/server/security";
import { isDemoMode } from "@/lib/config";

const schema = z.object({ token: z.string().min(3).max(200), eventId: z.string().min(1) });

/** Staff-only: validate a scanned QR pass and record attendance (kept separate from registrations). */
export async function POST(req: Request) {
  const user = await getSession();
  if (!can(user, "checkin")) return fail("Not authorised.", 401);
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return fail("Invalid scan.", 422);
  const { token, eventId } = parsed.data;
  const registrationId = verifyQrToken(token.trim(), eventId);
  if (!registrationId) return fail("This pass is not valid for this event.", 404);
  const store = getStore();
  const reg = await store.get("parentRegistrations", registrationId);
  if (!reg || reg.eventId !== eventId) return fail("Registration not found for this event.", 404);
  const already = Boolean(reg.checkedInAt);
  const now = new Date().toISOString();
  if (!already) {
    await store.update("parentRegistrations", reg.id, { checkedInAt: now });
    await store.insert("checkIns", { id: makeId("CHK"), createdAt: now, registrationId: reg.id, eventId, scannedBy: user!.email, day: now.slice(0, 10), isDemo: isDemoMode() || undefined });
  }
  return NextResponse.json({ ok: true, already, name: reg.name, registrationId: reg.id, checkedInAt: reg.checkedInAt ?? now, demo: isDemoMode() });
}
