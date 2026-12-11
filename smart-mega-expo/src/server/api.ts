import "server-only";
import { NextResponse } from "next/server";
import type { z } from "zod";
import { flattenErrors } from "@/lib/validation";
import { clientKey, rateLimit } from "./security";

/** Common guard for public form endpoints: same-origin check, rate limit, honeypot, zod validation. */
export async function parsePublicPost<S extends z.ZodTypeAny>(req: Request, schema: S, bucket: string): Promise<{ data: z.infer<S> } | { response: NextResponse }> {
  const origin = req.headers.get("origin");
  if (origin) {
    try { if (new URL(origin).host !== (req.headers.get("x-forwarded-host") ?? req.headers.get("host"))) return { response: fail("Cross-site requests are not accepted.", 403) }; }
    catch { return { response: fail("Bad origin.", 403) }; }
  }
  if (!rateLimit(`${bucket}:${clientKey(req)}`)) return { response: fail("Too many attempts. Please wait a minute and try again.", 429) };
  let body: unknown;
  try { body = await req.json(); } catch { return { response: fail("Invalid request.", 400) }; }
  if (body && typeof body === "object" && typeof (body as { hp?: unknown }).hp === "string" && (body as { hp: string }).hp.length > 0) {
    // Bots that fill the honeypot get a generic rejection.
    return { response: fail("Your submission could not be processed.", 400) };
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) return { response: NextResponse.json({ ok: false, error: "Please correct the highlighted fields.", fieldErrors: flattenErrors(parsed.error) }, { status: 422 }) };
  return { data: parsed.data };
}
export const fail = (error: string, status = 400) => NextResponse.json({ ok: false, error }, { status });
/** The honest demo-mode answer: validated, not stored, nothing sent. */
export const demoResponse = () => NextResponse.json({ ok: true, mode: "demo", stored: false });
