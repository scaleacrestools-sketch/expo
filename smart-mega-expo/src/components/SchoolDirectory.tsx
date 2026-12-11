"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { School as SchoolIcon } from "lucide-react";
import type { School } from "@/lib/types";

interface Edition { id: string; label: string; city: string }
const TYPES = [["", "All school types"], ["day", "Day schools"], ["boarding", "Boarding schools"], ["preschool", "Play schools & preschools"], ["hostel", "Student hostels"]];
const BOARDS = ["CBSE", "CISCE", "IB", "Cambridge", "State Board"];
const CLASS_BANDS = ["Pre-primary", "Primary", "Middle", "Secondary", "Senior secondary"];

/** Filterable directory. Lists only organiser-confirmed schools; shows an announcement state when there are none. */
export function SchoolDirectory({ schools, editions, exhibitHref }: { schools: School[]; editions: Edition[]; exhibitHref: string }) {
  const [f, setF] = useState({ city: "", edition: "", type: "", board: "", classes: "", location: "" });
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLSelectElement | HTMLInputElement>) => setF({ ...f, [k]: e.target.value });
  const cityOptions = [...new Set(editions.map((e) => e.city))];
  const results = useMemo(() => schools.filter((s) => {
    const ed = editions.find((e) => e.id === s.eventId);
    return (!f.city || ed?.city === f.city) && (!f.edition || s.eventId === f.edition) && (!f.type || s.type === f.type)
      && (!f.board || s.board.includes(f.board)) && (!f.classes || s.classes.toLowerCase().includes(f.classes.toLowerCase()))
      && (!f.location || s.location.toLowerCase().includes(f.location.toLowerCase()));
  }), [schools, editions, f]);

  return (
    <div>
      <form className="card grid grid-cols-2 gap-3 p-4 lg:grid-cols-6" onSubmit={(e) => e.preventDefault()} aria-label="Filter participating schools">
        <label className="text-sm font-semibold text-indigo">City<select className="input mt-1" value={f.city} onChange={set("city")}><option value="">All cities</option>{cityOptions.map((c) => <option key={c}>{c}</option>)}</select></label>
        <label className="text-sm font-semibold text-indigo">Event edition<select className="input mt-1" value={f.edition} onChange={set("edition")}><option value="">All editions</option>{editions.map((e) => <option key={e.id} value={e.id}>{e.label}</option>)}</select></label>
        <label className="text-sm font-semibold text-indigo">School type<select className="input mt-1" value={f.type} onChange={set("type")}>{TYPES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
        <label className="text-sm font-semibold text-indigo">Education board<select className="input mt-1" value={f.board} onChange={set("board")}><option value="">All boards</option>{BOARDS.map((b) => <option key={b}>{b}</option>)}</select></label>
        <label className="text-sm font-semibold text-indigo">Classes<select className="input mt-1" value={f.classes} onChange={set("classes")}><option value="">All classes</option>{CLASS_BANDS.map((b) => <option key={b}>{b}</option>)}</select></label>
        <label className="text-sm font-semibold text-indigo">Institution location<input className="input mt-1" value={f.location} onChange={set("location")} placeholder="e.g. Agra" /></label>
      </form>

      <p className="mt-4 text-sm text-ink-2" role="status" aria-live="polite">{schools.length === 0 ? "No schools have been announced yet." : `${results.length} of ${schools.length} schools shown.`}</p>

      {schools.length === 0 ? (
        <div className="mt-4 rounded-[var(--radius-lg)] border border-dashed border-plum/40 bg-white p-8 text-center md:p-12">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-tint text-plum"><SchoolIcon size={26} aria-hidden /></span>
          <h3 className="mt-4 text-3xl">Participating Schools Will Be Announced Soon.</h3>
          <p className="mx-auto mt-2 max-w-xl text-ink-2">Schools are listed here once their participation is confirmed by the organiser. Register for free and we will keep you updated.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link href={exhibitHref} className="btn btn-primary">Participate as a School</Link>
            <Link href="/for-parents" className="btn btn-outline">Why Parents Visit</Link>
          </div>
        </div>
      ) : results.length === 0 ? (
        <p className="card mt-4 p-8 text-center text-ink-2">No schools match these filters. Try removing one.</p>
      ) : (
        <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((s) => (
            <li key={s.id} className="card p-5">
              <p className="text-xs font-bold uppercase tracking-widest text-orange-text">{TYPES.find(([v]) => v === s.type)?.[1]}</p>
              <h3 className="mt-1 text-2xl">{s.name}</h3>
              <p className="mt-1 text-sm text-ink-2">{s.location} · {s.board} · {s.classes}</p>
              <p className="mt-3 text-[0.95rem]">{s.description}</p>
              <p className="mt-3 flex items-center justify-between text-sm font-semibold text-indigo">
                {s.stallNumber ? <span>Stall {s.stallNumber}</span> : <span />}
                {s.website && <a href={s.website} target="_blank" rel="noopener noreferrer" className="text-plum underline">School website</a>}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
