import Link from "next/link";
import { Stat, Table } from "@/components/admin/parts";
import { cities, events, formatInr } from "@/data/events";
import { dashboardMetrics } from "@/server/admin-data";
import { can, getSession } from "@/server/auth";

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ event?: string; city?: string }> }) {
  const user = await getSession();
  const q = await searchParams;
  const scoped = events.filter((e) => !q.city || e.citySlug === q.city);
  const eventId = q.event && events.some((e) => e.id === q.event) ? q.event : q.city ? scoped[0]?.id ?? "none" : undefined;
  const m = await dashboardMetrics(eventId);
  const money = can(user, "bookings");
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><h1 className="text-4xl">Dashboard</h1><p className="text-ink-2">Registrations, stalls, collections and lead sources.</p></div>
        <form className="flex flex-wrap items-end gap-2 text-sm">
          <label className="font-semibold">City<select name="city" defaultValue={q.city ?? ""} className="input mt-1 !py-2"><option value="">All cities</option>{cities.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}</select></label>
          <label className="font-semibold">Edition<select name="event" defaultValue={q.event ?? ""} className="input mt-1 !py-2"><option value="">All editions</option>{events.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}</select></label>
          <button className="btn btn-indigo btn-sm">Apply</button>
        </form>
      </div>
      {q.city && !scoped.length && <p className="mt-4 rounded-md bg-orange/25 p-3 text-sm font-semibold">No edition has been announced for this city yet, so there is nothing to report.</p>}
      <h2 className="mt-7 text-xl">Parents</h2>
      <div className="mt-2 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Total registrations" value={m.registrations} />
        <Stat label="Checked in at venue" value={m.checkIns} />
        <Stat label="City launch interest" value={m.cityInterest} note="People asking about planned cities" />
        <Stat label="Registrations by city" value={Object.keys(m.byCity).length ? Object.entries(m.byCity).map(([c, n]) => `${c}: ${n}`).join(", ") : "–"} />
      </div>
      <h2 className="mt-7 text-xl">Exhibitors & stalls</h2>
      <div className="mt-2 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Exhibitor enquiries" value={m.exhibitorEnquiries} />
        <Stat label="Confirmed bookings" value={m.confirmedBookings} note="Booking amount received or better" />
        <Stat label="Stalls available" value={`${m.stallsAvailable} / ${m.stallsTotal}`} />
        <Stat label="Stalls booked" value={m.stallsBooked} note={`${m.stallsHeld} held or blocked`} />
      </div>
      {money && <>
        <h2 className="mt-7 text-xl">Money</h2>
        <div className="mt-2 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <Stat label="Booking value" value={formatInr(m.bookingValue)} />
          <Stat label="Collected" value={formatInr(m.collected)} />
          <Stat label="Outstanding balance" value={formatInr(m.outstanding)} />
        </div>
      </>}
      <h2 className="mt-7 text-xl">Sponsorship</h2>
      <div className="mt-2 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Sponsorship enquiries" value={m.sponsorEnquiries} note="All cities" />
        <Stat label="Confirmed sponsors" value={m.sponsorsConfirmed} />
      </div>
      <h2 className="mb-2 mt-7 text-xl">Lead source performance</h2>
      <Table head={["Source", "Parent registrations", "Exhibitor enquiries"]} rows={Object.entries(m.bySource).map(([s, v]) => [s, v.registrations, v.exhibitorLeads])} empty="No attributed leads yet." />
      <p className="mt-6 text-sm text-ink-2">Need a file? <Link className="underline" href="/admin/reports">Reports & exports</Link></p>
    </>
  );
}
