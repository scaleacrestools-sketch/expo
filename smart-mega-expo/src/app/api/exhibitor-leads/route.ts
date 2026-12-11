import { NextResponse } from "next/server";
import { exhibitorLeadSchema } from "@/lib/validation";
import { isDemoMode } from "@/lib/config";
import { demoResponse, parsePublicPost } from "@/server/api";
import { getStore } from "@/server/store";
import { makeId } from "@/server/security";
import { sendMetaConversion } from "@/server/integrations";

export async function POST(req: Request) {
  const parsed = await parsePublicPost(req, exhibitorLeadSchema, "exh");
  if ("response" in parsed) return parsed.response;
  if (isDemoMode()) return demoResponse();
  const d = parsed.data;
  const id = makeId("EXH");
  await getStore().insert("exhibitorLeads", {
    id, createdAt: new Date().toISOString(), eventId: d.eventId, preferredCity: d.preferredCity, name: d.name, institution: d.institution,
    designation: d.designation, mobile: d.mobile, email: d.email, institutionType: d.institutionType, city: d.city, stallPackage: d.stallPackage,
    stallCount: d.stallCount, preferredStall: d.preferredStall, requirements: d.requirements, stage: "New Enquiry", attribution: d.attribution,
  });
  const trackingEventId = `exh_${id}`;
  await sendMetaConversion("Lead", trackingEventId, { mobile: d.mobile, email: d.email }, req, { lead_type: "exhibitor" });
  return NextResponse.json({ ok: true, mode: "live", stored: true, leadId: id, trackingEventId });
}
