import "server-only";
import { createHash } from "node:crypto";
import { integrations } from "@/lib/config";
import { getStore } from "./store";
import { makeId } from "./security";

/**
 * Outbound integrations. Each function is a no-op that reports `skipped` when its
 * credentials are absent — callers must never treat `skipped` as delivered.
 */
type Outcome = { status: "sent" | "skipped" | "failed"; providerMessageId?: string };

export async function sendWhatsAppTemplate(toMobile: string, template: string, params: string[], eventId?: string): Promise<Outcome> {
  if (!integrations().whatsapp) return { status: "skipped" };
  let outcome: Outcome = { status: "failed" };
  try {
    const res = await fetch(`https://graph.facebook.com/v21.0/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`, {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.WHATSAPP_ACCESS_TOKEN}`, "Content-Type": "application/json" },
      body: JSON.stringify({ messaging_product: "whatsapp", to: `91${toMobile}`, type: "template", template: { name: template, language: { code: "en" }, components: [{ type: "body", parameters: params.map((text) => ({ type: "text", text })) }] } }),
    });
    const json = (await res.json()) as { messages?: { id: string }[] };
    if (res.ok && json.messages?.[0]?.id) outcome = { status: "sent", providerMessageId: json.messages[0].id };
  } catch { /* logged below as failed */ }
  await getStore().insert("communicationLogs", { id: makeId("COM"), createdAt: new Date().toISOString(), channel: "whatsapp", template, recipientRef: `mobile:${toMobile.slice(-4)}`, eventId, status: outcome.status === "sent" ? "sent" : "failed", providerMessageId: outcome.providerMessageId });
  return outcome;
}

/** Provider-neutral transactional email (Resend-compatible HTTP API by default). */
export async function sendEmail(to: string, subject: string, html: string, eventId?: string): Promise<Outcome> {
  if (!integrations().email) return { status: "skipped" };
  let outcome: Outcome = { status: "failed" };
  try {
    const res = await fetch(process.env.EMAIL_API_URL || "https://api.resend.com/emails", {
      method: "POST", headers: { Authorization: `Bearer ${process.env.EMAIL_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: process.env.EMAIL_FROM, to, subject, html }),
    });
    const json = (await res.json()) as { id?: string };
    if (res.ok) outcome = { status: "sent", providerMessageId: json.id };
  } catch { /* failed */ }
  await getStore().insert("communicationLogs", { id: makeId("COM"), createdAt: new Date().toISOString(), channel: "email", template: subject, recipientRef: "email", eventId, status: outcome.status === "sent" ? "sent" : "failed", providerMessageId: outcome.providerMessageId });
  return outcome;
}

const sha = (v: string) => createHash("sha256").update(v.trim().toLowerCase()).digest("hex");
/** Meta Conversions API. Sends hashed identifiers only, with the same event_id the browser pixel uses for deduplication. */
export async function sendMetaConversion(eventName: string, eventId: string, user: { mobile?: string; email?: string }, req: Request, custom: Record<string, unknown> = {}): Promise<Outcome> {
  if (!integrations().metaCapi) return { status: "skipped" };
  try {
    const res = await fetch(`https://graph.facebook.com/v21.0/${process.env.META_PIXEL_ID}/events?access_token=${process.env.META_CAPI_TOKEN}`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ data: [{ event_name: eventName, event_time: Math.floor(Date.now() / 1000), event_id: eventId, action_source: "website", event_source_url: req.headers.get("referer") ?? undefined,
        user_data: { ph: user.mobile ? [sha(`91${user.mobile}`)] : undefined, em: user.email ? [sha(user.email)] : undefined, client_user_agent: req.headers.get("user-agent") ?? undefined }, custom_data: custom }] }),
    });
    return { status: res.ok ? "sent" : "failed" };
  } catch { return { status: "failed" }; }
}
