import { NextResponse } from "next/server";

/**
 * Standalone-preview implementation of POST /api/placement-application.
 *
 * In the real Finsckool app this route ALREADY EXISTS (its server code was not available for this
 * redesign) — keep that handler and delete this file when integrating. The client sends exactly the
 * same bodies as the live site: {type:"sign-up"|"slot-booking"|"support-ticket", ...} or
 * {answers, emiEligible, sourceUrl}.
 *
 * Here we validate shape/size and, if PLACEMENT_WEBHOOK_URL is set, forward the body server-side.
 */
const MAX_BYTES = 32 * 1024;
const TYPES = new Set(["sign-up", "slot-booking", "support-ticket"]);

export async function POST(req: Request) {
  const raw = await req.text();
  if (raw.length > MAX_BYTES) return NextResponse.json({ ok: false, error: "Payload too large" }, { status: 413 });
  let body: Record<string, unknown>;
  try {
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON" }, { status: 400 });
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) return NextResponse.json({ ok: false, error: "Invalid body" }, { status: 400 });

  const isApplication = typeof body.answers === "object" && body.answers !== null;
  if (!isApplication && !TYPES.has(String(body.type))) {
    return NextResponse.json({ ok: false, error: "Unknown event type" }, { status: 400 });
  }

  const target = process.env.PLACEMENT_WEBHOOK_URL;
  if (target) {
    try {
      const res = await fetch(target, { method: "POST", headers: { "Content-Type": "application/json" }, body: raw, signal: AbortSignal.timeout(10_000) });
      if (!res.ok) return NextResponse.json({ ok: false, error: "Upstream error" }, { status: 502 });
    } catch {
      return NextResponse.json({ ok: false, error: "Upstream unavailable" }, { status: 502 });
    }
  } else if (process.env.NODE_ENV !== "production") {
    // Dev only: log the event kind, never the personal data.
    console.info("[placement-application]", isApplication ? "application" : body.type, "(not forwarded: PLACEMENT_WEBHOOK_URL unset)");
  }
  return NextResponse.json({ ok: true });
}
