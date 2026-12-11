import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { CheckinClient } from "@/components/admin/CheckinClient";
import { ExportLink, Pill, Stat, Table } from "@/components/admin/parts";
import { cities, eventPath, eventStatusLabel, events, formatInr, getEventById, stallStatusLabels, zoneLabels } from "@/data/events";
import { images } from "@/data/images";
import { integrations, isDemoMode } from "@/lib/config";
import type { StallZone } from "@/lib/types";
import { updateStage } from "@/server/admin-actions";
import { MODULES } from "@/server/admin-modules";
import { DEMO_USERS, PERMISSIONS, ROLE_LABELS, can, getSession, type Module, type SessionUser } from "@/server/auth";
import { EXHIBITOR_STAGES, SPONSOR_STAGES, type Role } from "@/server/models";
import { getStore } from "@/server/store";

const date = (iso?: string) => (iso ? new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" }) : "–");
const evName = (id?: string) => (id && getEventById(id)?.name) || "–";
const yes = (b: boolean) => (b ? <Pill tone="green">Yes</Pill> : <Pill tone="grey">No</Pill>);
const demoTag = (d?: boolean) => (d ? <Pill tone="orange">Demo</Pill> : null);

function StageForm({ kind, id, stage, stages }: { kind: string; id: string; stage: string; stages: readonly string[] }) {
  return (
    <form action={updateStage} className="flex gap-1.5">
      <input type="hidden" name="kind" value={kind} /><input type="hidden" name="id" value={id} />
      <select name="stage" defaultValue={stage} aria-label="Pipeline stage" className="input !w-auto !py-1.5 !text-xs">{stages.map((s) => <option key={s}>{s}</option>)}</select>
      <button className="btn btn-outline btn-sm !px-2.5 !py-1">Save</button>
    </form>
  );
}

async function render(id: Module, user: SessionUser): Promise<ReactNode> {
  const store = getStore();
  switch (id) {
    case "cities":
      return <Table head={["City", "State", "Phase", "Public status", "Editions"]} rows={cities.map((c) => [c.name, c.state, `Phase ${c.phase}`, c.statusLabel, events.filter((e) => e.citySlug === c.slug).length || "None announced"])} />;
    case "events":
      return <Table head={["Edition", "Dates", "Venue", "Status", "Stalls", "Page"]} rows={events.map((e) => [e.name, `${e.dateLabel} · ${e.timingLabel}`, e.venue.name, <Pill key="s">{eventStatusLabel[e.status]}</Pill>, e.totalStalls, <a key="l" className="underline" href={eventPath(e)}>{eventPath(e)}</a>])} />;
    case "registrations": {
      const rows = await store.list("parentRegistrations");
      return <>
        <div className="mb-3 flex flex-wrap gap-2">{can(user, "registrations", "export") && <><ExportLink type="registrations">Export all (CSV)</ExportLink><ExportLink type="exhibitor-report">Exhibitor list: consenting parents only (CSV)</ExportLink></>}</div>
        <Table head={["ID", "Name", "Mobile", "Edition", "Class sought", "School type", "Day", "Share with schools", "Marketing", "Checked in", ""]} rows={rows.map((r) => [r.id, r.name, r.mobile, evName(r.eventId), r.classSought, r.schoolType, r.preferredDay, yes(r.consent.shareWithExhibitors), yes(r.consent.marketing), r.checkedInAt ? date(r.checkedInAt) : "–", demoTag(r.isDemo)])} />
      </>;
    }
    case "exhibitors": {
      const rows = await store.list("exhibitorLeads");
      return <>
        <div className="mb-3 flex flex-wrap gap-1.5">{EXHIBITOR_STAGES.map((s) => <Pill key={s} tone={rows.some((r) => r.stage === s) ? "indigo" : "grey"}>{s}: {rows.filter((r) => r.stage === s).length}</Pill>)}</div>
        <div className="mb-3">{can(user, "exhibitors", "export") && <ExportLink type="exhibitors">Export (CSV)</ExportLink>}</div>
        <Table head={["ID", "Institution", "Contact", "Phone / email", "Type", "Package", "Stalls", "Stage", ""]} rows={rows.map((r) => [r.id, r.institution, `${r.name}, ${r.designation}`, <span key="c">{r.mobile}<br />{r.email}</span>, r.institutionType, r.stallPackage, r.preferredStall ? `${r.stallCount} (prefers ${r.preferredStall})` : r.stallCount, <StageForm key="f" kind="exhibitor" id={r.id} stage={r.stage} stages={EXHIBITOR_STAGES} />, demoTag(r.isDemo)])} />
      </>;
    }
    case "schools": {
      const all = events.flatMap((e) => e.schools.map((s) => ({ ...s, ev: e.name })));
      return <Table head={["School", "Type", "Board", "Classes", "Location", "Stall", "Edition"]} rows={all.map((s) => [s.name, s.type, s.board, s.classes, s.location, s.stallNumber ?? "–", s.ev])} empty="No participating school has been published yet. The website shows “Participating Schools Will Be Announced Soon.” until confirmed schools are added." />;
    }
    case "stalls": {
      const rows = (await store.list("stalls")).sort((a, b) => a.number - b.number);
      const count = (s: string) => rows.filter((r) => r.status === s).length;
      return <>
        <div className="mb-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{(Object.keys(stallStatusLabels) as (keyof typeof stallStatusLabels)[]).filter((s) => count(s) || s === "available").map((s) => <Stat key={s} label={stallStatusLabels[s]} value={count(s)} />)}</div>
        <Table head={["Stall", "Edition", "Category", "Zone", "Status", ""]} rows={rows.map((r) => [`#${r.number}`, evName(r.eventId), r.category === "corner" ? "Corner" : "Basic", zoneLabels[r.zone as StallZone] ?? r.zone, <Pill key="s" tone={r.status === "available" ? "green" : "orange"}>{stallStatusLabels[r.status]}</Pill>, demoTag(r.isDemo)])} />
      </>;
    }
    case "bookings": {
      const rows = await store.list("bookings");
      return <>
        <div className="mb-3">{can(user, "bookings", "export") && <ExportLink type="bookings">Export (CSV)</ExportLink>}</div>
        <Table head={["ID", "Institution", "Edition", "Stalls", "Package", "Total", "Paid", "Balance", "Status", ""]} rows={rows.map((b) => [b.id, b.institution, evName(b.eventId), b.stallNumbers.join(", "), b.packageId, formatInr(b.totalInr), formatInr(b.paidInr), formatInr(b.totalInr - b.paidInr), <Pill key="s">{b.status.replaceAll("_", " ")}</Pill>, demoTag(b.isDemo)])} />
      </>;
    }
    case "payments": {
      const rows = await store.list("payments");
      const i = integrations();
      return <>
        <p className="mb-3 rounded-md bg-tint p-3 text-sm">Online payment gateway: <strong>{i.razorpay ? "configured" : "not configured"}</strong>. {i.razorpay ? "" : "Until it is, payments are recorded manually and no online payment can be taken."}</p>
        <div className="mb-3">{can(user, "payments", "export") && <ExportLink type="payments">Export (CSV)</ExportLink>}</div>
        <Table head={["ID", "Booking", "Amount", "Method", "Status", "Receipt", "Invoice", "Date", ""]} rows={rows.map((p) => [p.id, p.bookingId, formatInr(p.amountInr), p.method.replace("_", " "), <Pill key="s" tone={p.status === "captured" ? "green" : "grey"}>{p.status}</Pill>, p.receiptNumber ?? "–", p.invoiceNumber ?? "–", date(p.createdAt), demoTag(p.isDemo)])} />
      </>;
    }
    case "sponsorship": {
      const rows = await store.list("sponsorEnquiries");
      return <>
        <div className="mb-3">{can(user, "sponsorship", "export") && <ExportLink type="sponsorship">Export (CSV)</ExportLink>}</div>
        <Table head={["ID", "Company", "Contact", "Phone / email", "Category", "City", "Stage", ""]} rows={rows.map((r) => [r.id, r.company, `${r.name}, ${r.designation}`, <span key="c">{r.mobile}<br />{r.email}</span>, r.category, r.preferredCity, <StageForm key="f" kind="sponsor" id={r.id} stage={r.stage} stages={SPONSOR_STAGES} />, demoTag(r.isDemo)])} />
      </>;
    }
    case "checkin": {
      const rows = await store.list("checkIns");
      return <>
        <CheckinClient events={events.map((e) => ({ id: e.id, name: e.name }))} />
        <h2 className="mb-2 mt-7 text-xl">Recent check-ins</h2>
        <Table head={["Registration", "Edition", "Day", "Scanned by"]} rows={rows.slice(-50).reverse().map((c) => [c.registrationId, evName(c.eventId), c.day, c.scannedBy])} empty="No check-ins recorded." />
      </>;
    }
    case "programme":
      return <>{events.map((e) => <div key={e.id} className="mb-6"><h2 className="mb-2 text-xl">{e.name}</h2><Table head={["Day", "Date", "Theme", "Programme items"]} rows={e.schedule.map((d) => [d.label, d.dateLabel, d.theme, <ul key="i" className="list-disc pl-4">{d.items.map((x) => <li key={x}>{x}</li>)}</ul>])} /></div>)}<p className="text-sm text-ink-2">Session times are not published until the organiser confirms them.</p></>;
    case "gallery":
      return <>
        <h2 className="mb-2 text-xl">Event photographs</h2>
        <Table head={["Edition", "Image"]} rows={events.flatMap((e) => e.gallery.map((g) => [e.name, g.alt]))} empty="No event photographs uploaded. Real photographs can be added after each edition." />
        <h2 className="mb-2 mt-7 text-xl">Concept visuals in use on the website</h2>
        <Table head={["Key", "File", "Description"]} rows={Object.entries(images).map(([k, v]) => [k, v.src, v.alt])} />
      </>;
    case "communications": {
      const rows = await store.list("communicationLogs");
      const i = integrations();
      return <>
        <div className="mb-4 grid gap-3 sm:grid-cols-2"><Stat label="WhatsApp Cloud API" value={i.whatsapp ? "Connected" : "Not connected"} /><Stat label="Email service" value={i.email ? "Connected" : "Not connected"} /></div>
        <Table head={["Date", "Channel", "Template", "Recipient", "Status"]} rows={rows.map((c) => [date(c.createdAt), c.channel, c.template, c.recipientRef, c.status])} empty="No messages have been sent. Messages are only sent when a messaging service is connected." />
      </>;
    }
    case "content":
      return <Table head={["Content", "Maintained in", "Shown on"]} rows={[
        ["Cities, editions, stall packages, schedule, booking policy", "src/data/events.ts", "Home, event pages, floor plan"],
        ["Parent benefits, school categories, FAQs", "src/data/content.ts", "Home, For Parents, FAQs"],
        ["Organiser name, contact, navigation", "src/data/site.ts", "Header, footer, contact"],
        ["Image list and descriptions", "src/data/images.ts", "All pages"],
      ]} />;
    case "reports":
      return <div className="space-y-3">
        {([["registrations", "registrations", "All parent registrations"], ["exhibitor-report", "registrations", "Exhibitor list: only parents who agreed to share their enquiry"], ["exhibitors", "exhibitors", "Exhibitor enquiries and stages"], ["sponsorship", "sponsorship", "Sponsorship enquiries"], ["bookings", "bookings", "Stall bookings and balances"], ["payments", "payments", "Payments and receipts"]] as [string, Module, string][])
          .filter(([, m]) => can(user, m, "export"))
          .map(([t, , label]) => <div key={t} className="card flex flex-wrap items-center justify-between gap-3 p-4"><span className="font-semibold">{label}</span><span className="flex flex-wrap gap-2"><ExportLink type={t}>All editions</ExportLink>{events.map((e) => <ExportLink key={e.id} type={t} event={e.id}>{e.citySlug} {e.edition}</ExportLink>)}</span></div>)}
        <p className="text-sm text-ink-2">Every export is written to the audit log with the staff member&rsquo;s email.</p>
      </div>;
    case "users": {
      const roles = Object.keys(ROLE_LABELS) as Role[];
      return <>
        {isDemoMode() && <><h2 className="mb-2 text-xl">Demonstration accounts</h2><Table head={["Name", "Email", "Role"]} rows={DEMO_USERS.map((u) => [u.name, u.email, ROLE_LABELS[u.role]])} /></>}
        {!isDemoMode() && <p className="card p-4 text-sm">Staff accounts are defined in the <code>ADMIN_USERS</code> environment variable (see docs/deployment.md).</p>}
        <h2 className="mb-2 mt-7 text-xl">Role access matrix</h2>
        <Table head={["Module", ...roles.map((r) => ROLE_LABELS[r])]} rows={MODULES.map((m) => [m.label, ...roles.map((r) => PERMISSIONS[m.id].view.includes(r) ? (PERMISSIONS[m.id].export?.includes(r) ? "View + export" : "View") : "–")])} />
      </>;
    }
    case "settings": {
      const i = integrations();
      const audit = await store.list("auditLogs");
      return <>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          <Stat label="Operating mode" value={isDemoMode() ? "Demonstration" : "Live"} note={isDemoMode() ? "Forms validate but nothing is stored" : "Submissions are stored"} />
          <Stat label="Database" value={i.database ? "Configured" : "Not configured"} />
          <Stat label="Razorpay" value={i.razorpay ? "Configured" : "Not configured"} note={i.razorpayWebhook ? "Webhook secret set" : "Webhook secret missing"} />
          <Stat label="WhatsApp Cloud API" value={i.whatsapp ? "Configured" : "Not configured"} />
          <Stat label="Email" value={i.email ? "Configured" : "Not configured"} />
          <Stat label="Meta Conversions API" value={i.metaCapi ? "Configured" : "Not configured"} />
        </div>
        <h2 className="mb-2 mt-7 text-xl">Audit log</h2>
        <Table head={["When", "Who", "Action", "Entity", "Details"]} rows={audit.slice(-50).reverse().map((a) => [date(a.createdAt), a.actor, a.action, `${a.entity}${a.entityId ? ` ${a.entityId}` : ""}`, a.meta ? JSON.stringify(a.meta) : ""])} empty="No audited actions yet." />
      </>;
    }
    default:
      return null;
  }
}

export default async function ModulePage({ params }: { params: Promise<{ module: string }> }) {
  const { module: slug } = await params;
  const mod = MODULES.find((m) => m.id === slug && m.id !== "dashboard");
  if (!mod) notFound();
  const user = (await getSession())!;
  return (
    <>
      <h1 className="text-4xl">{mod.label}</h1>
      <p className="mb-5 text-ink-2">{mod.blurb}</p>
      {can(user, mod.id) ? await render(mod.id, user) : <p role="alert" className="card border-l-4 border-magenta p-5 font-semibold">Your role ({ROLE_LABELS[user.role]}) does not have access to this module.</p>}
    </>
  );
}
