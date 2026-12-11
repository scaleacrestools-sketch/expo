import { NextResponse } from "next/server";
import { isDemoMode } from "@/lib/config";
import { getEventById, stallLayouts } from "@/data/events";
import { getStore } from "@/server/store";

export const dynamic = "force-dynamic";

/**
 * Public stall inventory for the floor plan.
 * Demo mode returns the indicative layout with `live: false` — the UI must not present it as availability.
 * Only the stall number and a public status are exposed; never who booked or what was paid.
 */
export async function GET(req: Request) {
  const eventId = new URL(req.url).searchParams.get("event") ?? "";
  const layout = stallLayouts[eventId];
  if (!getEventById(eventId) || !layout) return NextResponse.json({ ok: false, error: "Unknown event." }, { status: 404 });
  if (isDemoMode()) return NextResponse.json({ ok: true, live: false, stalls: layout.map((s) => ({ number: s.number, status: s.status })) });
  const records = await getStore().list("stalls", { eventId });
  const byNumber = new Map(records.map((r) => [r.number, r.status]));
  return NextResponse.json({ ok: true, live: true, stalls: layout.map((s) => ({ number: s.number, status: byNumber.get(s.number) ?? s.status })) });
}
