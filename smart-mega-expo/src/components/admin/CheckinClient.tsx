"use client";
import { useState } from "react";

type Result = { ok: true; already: boolean; name: string; registrationId: string; demo: boolean } | { ok: false; error: string };

/** Entry-desk screen: paste or scan (hardware scanners type the code and press Enter). */
export function CheckinClient({ events }: { events: { id: string; name: string }[] }) {
  const [res, setRes] = useState<Result | null>(null);
  const [busy, setBusy] = useState(false);
  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget; const fd = new FormData(form);
    setBusy(true);
    try {
      const r = await fetch("/api/checkin", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token: fd.get("token"), eventId: fd.get("eventId") }) });
      setRes(await r.json());
      (form.elements.namedItem("token") as HTMLInputElement).value = "";
    } catch { setRes({ ok: false, error: "Network error. Try again." }); }
    setBusy(false);
  }
  return (
    <div className="max-w-xl">
      <form onSubmit={onSubmit} className="card space-y-4 p-5">
        <label className="block text-sm font-semibold">Event
          <select name="eventId" className="input mt-1">{events.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}</select>
        </label>
        <label className="block text-sm font-semibold">Pass code
          <input name="token" className="input mt-1 font-mono" required autoFocus autoComplete="off" placeholder="Scan the QR pass or type the code" />
        </label>
        <button className="btn btn-indigo" disabled={busy}>{busy ? "Checking…" : "Check In"}</button>
      </form>
      <div aria-live="polite" className="mt-4">
        {res && (res.ok
          ? <p className={`rounded-md p-4 font-semibold ${res.already ? "bg-orange/30" : "bg-green-100 text-green-900"}`}>{res.already ? "Already checked in: " : "Checked in: "}{res.name} ({res.registrationId}){res.demo && " (demonstration record; not saved permanently)"}</p>
          : <p role="alert" className="rounded-md bg-magenta/10 p-4 font-semibold text-orange-text">{res.error}</p>)}
      </div>
    </div>
  );
}
