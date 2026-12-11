"use server";
import { revalidatePath } from "next/cache";
import { can, getSession } from "./auth";
import { EXHIBITOR_STAGES, SPONSOR_STAGES } from "./models";
import { makeId } from "./security";
import { getStore } from "./store";

/** Move a lead through its pipeline. Permission-checked and written to the audit log. */
export async function updateStage(form: FormData) {
  const user = await getSession();
  const kind = String(form.get("kind")), id = String(form.get("id")), stage = String(form.get("stage"));
  const store = getStore();
  if (kind === "exhibitor" && can(user, "exhibitors") && (EXHIBITOR_STAGES as readonly string[]).includes(stage)) {
    await store.update("exhibitorLeads", id, { stage: stage as (typeof EXHIBITOR_STAGES)[number] });
  } else if (kind === "sponsor" && can(user, "sponsorship") && (SPONSOR_STAGES as readonly string[]).includes(stage)) {
    await store.update("sponsorEnquiries", id, { stage: stage as (typeof SPONSOR_STAGES)[number] });
  } else return;
  await store.insert("auditLogs", { id: makeId("AUD"), createdAt: new Date().toISOString(), actor: user!.email, action: "stage_change", entity: kind, entityId: id, meta: { stage } });
  revalidatePath("/admin", "layout");
}
