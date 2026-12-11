import { NextResponse } from "next/server";
import { can, getSession, type Module } from "@/server/auth";
import { getStore } from "@/server/store";
import { makeId } from "@/server/security";
import { toCsv } from "@/server/csv";
import type { CollectionName } from "@/server/models";

const EXPORTS: Record<string, { module: Module; collection: CollectionName }> = {
  registrations: { module: "registrations", collection: "parentRegistrations" },
  "exhibitor-report": { module: "registrations", collection: "parentRegistrations" },
  exhibitors: { module: "exhibitors", collection: "exhibitorLeads" },
  sponsorship: { module: "sponsorship", collection: "sponsorEnquiries" },
  bookings: { module: "bookings", collection: "bookings" },
  payments: { module: "payments", collection: "payments" },
};

export async function GET(req: Request) {
  const user = await getSession();
  const q = new URL(req.url).searchParams;
  const type = q.get("type") ?? "";
  const spec = EXPORTS[type];
  if (!spec) return NextResponse.json({ ok: false, error: "Unknown export." }, { status: 404 });
  if (!can(user, spec.module, "export")) return NextResponse.json({ ok: false, error: "You do not have permission to export this data." }, { status: 403 });
  const eventId = q.get("event") || undefined;
  const store = getStore();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let rows = (await store.list(spec.collection, eventId ? ({ eventId } as any) : undefined)) as unknown as Record<string, unknown>[];
  if (type === "exhibitor-report") {
    // The list shared with exhibitors contains ONLY parents who opted in to sharing.
    rows = rows.filter((r) => (r.consent as { shareWithExhibitors?: boolean })?.shareWithExhibitors === true)
      .map((r) => ({ name: r.name, mobile: r.mobile, email: r.email ?? "", locality: r.locality, classSought: r.classSought, schoolType: r.schoolType }));
  }
  await store.insert("auditLogs", { id: makeId("AUD"), createdAt: new Date().toISOString(), actor: user!.email, action: "export", entity: type, meta: { eventId, rows: rows.length } });
  return new NextResponse(toCsv(rows), { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="${type}${eventId ? `-${eventId}` : ""}.csv"`, "Cache-Control": "no-store" } });
}
