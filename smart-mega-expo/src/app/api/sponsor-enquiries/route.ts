import { NextResponse } from "next/server";
import { sponsorEnquirySchema } from "@/lib/validation";
import { isDemoMode } from "@/lib/config";
import { demoResponse, parsePublicPost } from "@/server/api";
import { getStore } from "@/server/store";
import { makeId } from "@/server/security";
import { sendMetaConversion } from "@/server/integrations";

export async function POST(req: Request) {
  const parsed = await parsePublicPost(req, sponsorEnquirySchema, "spn");
  if ("response" in parsed) return parsed.response;
  if (isDemoMode()) return demoResponse();
  const d = parsed.data;
  const id = makeId("SPN");
  await getStore().insert("sponsorEnquiries", {
    id, createdAt: new Date().toISOString(), name: d.name, company: d.company, designation: d.designation, category: d.category, mobile: d.mobile,
    email: d.email, preferredCity: d.preferredCity, interest: d.interest, requirements: d.requirements, stage: "New Enquiry", attribution: d.attribution,
  });
  const trackingEventId = `spn_${id}`;
  await sendMetaConversion("Lead", trackingEventId, { mobile: d.mobile, email: d.email }, req, { lead_type: "sponsor" });
  return NextResponse.json({ ok: true, mode: "live", stored: true, enquiryId: id, trackingEventId });
}
