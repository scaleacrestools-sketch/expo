import { NextResponse } from "next/server";
import { cityInterestSchema } from "@/lib/validation";
import { isDemoMode } from "@/lib/config";
import { getCity } from "@/data/events";
import { demoResponse, fail, parsePublicPost } from "@/server/api";
import { getStore } from "@/server/store";
import { makeId } from "@/server/security";

export async function POST(req: Request) {
  const parsed = await parsePublicPost(req, cityInterestSchema, "cin");
  if ("response" in parsed) return parsed.response;
  const d = parsed.data;
  if (!getCity(d.citySlug)) return fail("Unknown city.", 404);
  if (isDemoMode()) return demoResponse();
  const id = makeId("CIN");
  await getStore().insert("cityInterest", { id, createdAt: new Date().toISOString(), citySlug: d.citySlug, name: d.name, mobile: d.mobile, role: d.role, attribution: d.attribution });
  return NextResponse.json({ ok: true, mode: "live", stored: true });
}
