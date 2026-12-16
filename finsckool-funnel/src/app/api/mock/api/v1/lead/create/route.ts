import { NextResponse } from "next/server";

/**
 * QA mock of POST https://api.finsckool.com/api/v1/lead/create.
 * Active only when NEXT_PUBLIC_API_BASE_URL points at /api/mock/ — and in production builds only
 * when ENABLE_MOCK_API=true (staging previews). Validates the same required fields the client sends.
 */
const REQUIRED = ["formTitle", "sourceOfLead", "fullName", "email", "phoneNumber", "highestQualification", "collegeName", "gender", "fieldOfInterest"];

export async function POST(req: Request) {
  if (process.env.NODE_ENV === "production" && process.env.ENABLE_MOCK_API !== "true") {
    return NextResponse.json({ message: "Not found" }, { status: 404 });
  }
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ message: "Invalid JSON" }, { status: 400 });
  }
  const missing = REQUIRED.filter((k) => typeof body[k] !== "string" || !(body[k] as string).trim());
  if (missing.length) return NextResponse.json({ message: `Missing: ${missing.join(", ")}` }, { status: 422 });
  if (!/^[6-9]\d{9}$/.test(String(body.phoneNumber))) return NextResponse.json({ message: "Invalid phone" }, { status: 422 });
  return NextResponse.json({ success: true, message: "Lead created (mock)", data: { _id: `mock_${Date.now()}` } }, { status: 201 });
}
