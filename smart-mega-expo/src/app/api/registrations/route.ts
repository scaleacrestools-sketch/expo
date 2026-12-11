import { NextResponse } from "next/server";
import QRCode from "qrcode";
import { parentRegistrationSchema } from "@/lib/validation";
import { isDemoMode } from "@/lib/config";
import { getEventById } from "@/data/events";
import { demoResponse, fail, parsePublicPost } from "@/server/api";
import { getStore } from "@/server/store";
import { makeId, qrToken } from "@/server/security";
import { sendEmail, sendMetaConversion, sendWhatsAppTemplate } from "@/server/integrations";

export async function POST(req: Request) {
  const parsed = await parsePublicPost(req, parentRegistrationSchema, "reg");
  if ("response" in parsed) return parsed.response;
  const d = parsed.data;
  const event = getEventById(d.eventId);
  if (!event) return fail("Unknown event.", 404);
  if (event.registrationStatus !== "open") return fail("Registration is not open for this event.", 409);
  if (isDemoMode()) return demoResponse();

  const store = getStore();
  const now = new Date().toISOString();
  const id = makeId(`${event.citySlug.slice(0, 3).toUpperCase()}${String(event.year).slice(2)}`);
  await store.insert("parentRegistrations", {
    id, createdAt: now, eventId: event.id, citySlug: event.citySlug, name: d.name, mobile: d.mobile, email: d.email, locality: d.locality ?? "",
    classSought: d.classSought, schoolType: d.schoolType ?? "Not specified", preferredDay: d.preferredDay,
    consent: { event: true, shareWithExhibitors: d.consentShare, marketing: d.consentMarketing, recordedAt: now }, attribution: d.attribution,
  });
  for (const [purpose, granted] of [["event_communications", true], ["share_with_exhibitors", d.consentShare], ["future_marketing", d.consentMarketing]] as const) {
    await store.insert("consentRecords", { id: makeId("CNS"), createdAt: now, subjectType: "parent", subjectId: id, purpose, granted, source: "web_registration_form" });
  }
  const token = qrToken(id, event.id);
  await store.insert("qrPasses", { id: makeId("QR"), createdAt: now, registrationId: id, eventId: event.id, token, revoked: false });
  const qrDataUrl = await QRCode.toDataURL(token, { margin: 1, width: 440, color: { dark: "#36315f", light: "#ffffff" } });

  const trackingEventId = `reg_${id}`;
  // Best-effort notifications; each records its own outcome and never blocks the pass.
  await Promise.allSettled([
    sendWhatsAppTemplate(d.mobile, process.env.WHATSAPP_TEMPLATE_REGISTRATION || "registration_confirmation", [d.name, event.name, event.dateLabel, id], event.id),
    d.email ? sendEmail(d.email, `Your free entry pass – ${event.name}`, `<p>Dear ${d.name},</p><p>You are registered for ${event.name}, ${event.dateLabel}, ${event.venue.name}.</p><p>Registration ID: <strong>${id}</strong></p>`, event.id) : Promise.resolve(),
    sendMetaConversion("CompleteRegistration", trackingEventId, { mobile: d.mobile, email: d.email }, req, { event_edition: event.id }),
  ]);
  return NextResponse.json({ ok: true, mode: "live", stored: true, registrationId: id, qrDataUrl, trackingEventId });
}
