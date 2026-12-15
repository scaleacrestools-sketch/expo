import { NextResponse } from "next/server";
import { enquirySchema, fieldErrors } from "@/lib/enquiry";
import { site } from "@/content/site";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const WINDOW_MS = 10 * 60 * 1000;
const LIMIT = 5;
const hits = new Map<string, number[]>();

function rateLimited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > LIMIT;
}

function sameOrigin(req: Request) {
  const origin = req.headers.get("origin");
  if (!origin) return true; // non-browser clients; other checks still apply
  try {
    const o = new URL(origin).host;
    const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
    return o === host || o === new URL(site.url).host;
  } catch {
    return false;
  }
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export async function POST(req: Request) {
  if (!sameOrigin(req)) return NextResponse.json({ message: "Request refused." }, { status: 403 });
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "local";
  if (rateLimited(ip)) return NextResponse.json({ message: "Too many enquiries from this connection. Please wait a few minutes." }, { status: 429 });

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ message: "Invalid request." }, { status: 400 });
  }
  const parsed = enquirySchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ message: "Please correct the highlighted fields.", errors: fieldErrors(parsed.error) }, { status: 422 });

  const e = parsed.data;
  // Spam traps: silently accept, deliver nothing.
  if (e.website || Date.now() - e.startedAt < 3000) return NextResponse.json({ ok: true });

  const webhook = process.env.ENQUIRY_WEBHOOK_URL;
  const emailKey = process.env.EMAIL_API_KEY;
  const emailFrom = process.env.EMAIL_FROM;
  if (!webhook && !(emailKey && emailFrom)) {
    return NextResponse.json({ message: "Online enquiries are not switched on for this copy of the website yet." }, { status: 503 });
  }

  const record = { ...e, submittedAt: new Date().toISOString(), site: site.url };
  delete (record as Partial<typeof record>).website;
  const tasks: Promise<Response>[] = [];
  if (webhook) {
    tasks.push(fetch(webhook, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(record), signal: AbortSignal.timeout(8000) }));
  }
  if (emailKey && emailFrom) {
    const rows = ([["Name", e.name], ["Company", e.company], ["Email", e.email], ["Phone", e.phone], ["Enquiry about", e.enquiryType], ["City", e.city], ["Date", e.eventDate], ["Page", e.source]] as const)
      .filter(([, v]) => v)
      .map(([k, v]) => `<tr><th align="left">${k}</th><td>${esc(v)}</td></tr>`).join("");
    tasks.push(fetch(process.env.EMAIL_API_URL || "https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${emailKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: emailFrom,
        to: [process.env.ENQUIRY_EMAIL_TO || site.email],
        reply_to: e.email,
        subject: `Website enquiry: ${e.enquiryType} — ${e.name}`,
        html: `<table>${rows}</table><p>${esc(e.message).replace(/\n/g, "<br>")}</p>`,
      }),
      signal: AbortSignal.timeout(8000),
    }));
  }

  const results = await Promise.allSettled(tasks);
  const delivered = results.some((r) => r.status === "fulfilled" && r.value.ok);
  if (!delivered) {
    console.error("Enquiry delivery failed", results.map((r) => (r.status === "fulfilled" ? r.value.status : String(r.reason))));
    return NextResponse.json({ message: "We could not deliver your enquiry just now." }, { status: 502 });
  }
  return NextResponse.json({ ok: true });
}
