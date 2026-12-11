import { NextResponse } from "next/server";
import { authenticate, createSession } from "@/server/auth";
import { clientKey, rateLimit } from "@/server/security";

export async function POST(req: Request) {
  if (!rateLimit(`login:${clientKey(req)}`, 6, 5 * 60_000)) return NextResponse.json({ ok: false, error: "Too many attempts. Try again in a few minutes." }, { status: 429 });
  const form = await req.formData();
  const user = await authenticate(String(form.get("email") ?? ""), String(form.get("password") ?? ""));
  const url = new URL(req.url);
  if (!user) return NextResponse.redirect(new URL("/admin/login?error=1", url), 303);
  await createSession(user);
  return NextResponse.redirect(new URL("/admin", url), 303);
}
