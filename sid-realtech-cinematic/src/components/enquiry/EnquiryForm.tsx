"use client";

import { type FormEvent, useId, useState } from "react";
import { AlertTriangle, CheckCircle2, MessageCircle, Phone } from "lucide-react";
import { developer, flags, project } from "@/data/project";
import { readUtm } from "@/lib/utm";

const CALLBACK_TIMES = ["Morning (10am – 1pm)", "Afternoon (1pm – 4pm)", "Evening (4pm – 7pm)"];
const RESIDENCES = ["3 BHK", "4 BHK", "Not sure yet"];

type Fields = { name: string; phone: string; email: string; residence: string; callback: string; visitDate: string; consent: boolean };
type Errors = Partial<Record<keyof Fields, string>>;
type Status = { kind: "idle" | "sending" | "demo" | "sent" } | { kind: "error"; message: string };

const EMPTY: Fields = { name: "", phone: "", email: "", residence: "", callback: "", visitDate: "", consent: false };

export function validate(f: Fields): Errors {
  const e: Errors = {};
  if (f.name.trim().length < 2) e.name = "Please enter your full name.";
  else if (!/^[\p{L} .'-]+$/u.test(f.name.trim())) e.name = "Use letters, spaces, apostrophes or hyphens only.";
  const digits = f.phone.replace(/[\s()-]/g, "");
  if (!digits) e.phone = "Please enter a phone number.";
  else if (!/^(\+91|0)?[6-9]\d{9}$/.test(digits) && !/^\+\d{8,15}$/.test(digits)) e.phone = "Enter a 10-digit Indian mobile number, or an international number starting with +.";
  if (f.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.trim())) e.email = "Enter a valid email address, or leave it blank.";
  if (!f.residence) e.residence = "Choose a residence type.";
  if (!f.callback) e.callback = "Choose a callback time.";
  if (f.visitDate) {
    const d = new Date(f.visitDate + "T00:00:00");
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (Number.isNaN(d.getTime()) || d < today) e.visitDate = "Choose today or a later date.";
  }
  if (!f.consent) e.consent = "Please give consent so the team can contact you.";
  return e;
}

/**
 * The enquiry and visit-booking form. Fields are validated in the browser.
 * Until the client approves lead capture and supplies a real endpoint, a valid form is
 * NOT sent: the visitor is told so plainly and offered call / WhatsApp instead.
 * A success message appears only after a real endpoint confirms receipt.
 */
export function EnquiryForm({ heading = "Book a visit", compact = false, submitLabel = "Request a callback", topic = "book a visit to Ellington 86" }: { heading?: string; compact?: boolean; submitLabel?: string; topic?: string }) {
  const id = useId();
  const [f, setF] = useState<Fields>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [touched, setTouched] = useState(false);
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const live = flags.leadCaptureEnabled && Boolean(flags.leadEndpoint);

  const set = <K extends keyof Fields>(k: K, v: Fields[K]) => {
    const next = { ...f, [k]: v };
    setF(next);
    if (touched) setErrors(validate(next));
    if (status.kind === "demo") setStatus({ kind: "idle" });
  };

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setTouched(true);
    const errs = validate(f);
    setErrors(errs);
    if (Object.keys(errs).length) {
      const first = e.currentTarget.querySelector<HTMLElement>('[aria-invalid="true"]');
      first?.focus();
      return;
    }
    if (!live) return setStatus({ kind: "demo" });
    setStatus({ kind: "sending" });
    try {
      const res = await fetch(flags.leadEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...f, project: project.name, attribution: readUtm(), page: window.location.href }),
      });
      if (!res.ok) throw new Error(String(res.status));
      setStatus({ kind: "sent" });
    } catch {
      setStatus({ kind: "error", message: `We could not send your enquiry. Please call ${developer.phoneDisplay}.` });
    }
  }

  const whatsapp = `https://wa.me/919217959590?text=${encodeURIComponent(
    `Hi SID Realtech, I would like to ${topic}.\nName: ${f.name}\nResidence: ${f.residence}\nPreferred callback: ${f.callback}${f.visitDate ? `\nPreferred visit date: ${f.visitDate}` : ""}`,
  )}`;
  const err = (k: keyof Fields) =>
    errors[k] ? (
      <span id={`${id}-${k}-err`} className="field-err">{errors[k]}</span>
    ) : null;
  const a = (k: keyof Fields) => ({ "aria-invalid": errors[k] ? true : undefined, "aria-describedby": errors[k] ? `${id}-${k}-err` : undefined });

  if (status.kind === "sent") {
    return <p role="status" className="copy flex gap-2"><CheckCircle2 className="shrink-0 text-gold-light" /> Thank you. SID Realtech has received your request.</p>;
  }

  return (
    <form onSubmit={submit} noValidate className="grid gap-4" aria-label={heading}>
      {!live && (
        <p role="note" className="flex gap-2 rounded-xl border border-[#f3c969]/50 bg-[#f3c969]/10 p-3 text-sm leading-relaxed text-cream">
          <AlertTriangle size={18} className="mt-0.5 shrink-0 text-[#f3c969]" />
          <span><strong className="font-semibold">Demonstration mode.</strong> This preview checks your details but does not send them. Online enquiries go live once SID Realtech approves the integration. To book now, call or WhatsApp the team.</span>
        </p>
      )}
      <div className={`grid gap-4 ${compact ? "" : "sm:grid-cols-2"}`}>
        <label className="field-v">
          <span>Full name *</span>
          <input value={f.name} onChange={(e) => set("name", e.target.value)} autoComplete="name" {...a("name")} />
          {err("name")}
        </label>
        <label className="field-v">
          <span>Phone *</span>
          <input value={f.phone} onChange={(e) => set("phone", e.target.value)} type="tel" inputMode="tel" autoComplete="tel" placeholder="+91" {...a("phone")} />
          {err("phone")}
        </label>
        <label className="field-v">
          <span>Email (optional)</span>
          <input value={f.email} onChange={(e) => set("email", e.target.value)} type="email" inputMode="email" autoComplete="email" {...a("email")} />
          {err("email")}
        </label>
        <label className="field-v">
          <span>Preferred residence *</span>
          <select value={f.residence} onChange={(e) => set("residence", e.target.value)} {...a("residence")}>
            <option value="">Select</option>
            {RESIDENCES.map((r) => <option key={r}>{r}</option>)}
          </select>
          {err("residence")}
        </label>
        <label className="field-v">
          <span>Preferred callback time *</span>
          <select value={f.callback} onChange={(e) => set("callback", e.target.value)} {...a("callback")}>
            <option value="">Select</option>
            {CALLBACK_TIMES.map((t) => <option key={t}>{t}</option>)}
          </select>
          {err("callback")}
        </label>
        <label className="field-v">
          <span>Preferred visit date (optional)</span>
          <input value={f.visitDate} onChange={(e) => set("visitDate", e.target.value)} type="date" {...a("visitDate")} />
          {err("visitDate")}
        </label>
      </div>
      <label className="flex items-start gap-3 text-sm leading-relaxed text-cream/85">
        <input type="checkbox" checked={f.consent} onChange={(e) => set("consent", e.target.checked)} className="mt-1 h-5 w-5 shrink-0 accent-[#c9a05a]" {...a("consent")} />
        <span>I consent to receive calls, SMS, emails and WhatsApp messages from SID Realtech and its representatives about Ellington 86, overriding DNC/NDNC preferences. *</span>
      </label>
      {err("consent")}
      <button type="submit" disabled={status.kind === "sending"} className="btn-gold">{status.kind === "sending" ? "Sending…" : submitLabel}</button>
      {status.kind === "demo" && (
        <div role="alert" className="grid gap-3 rounded-xl border border-cream/25 p-4">
          <p className="copy"><strong className="text-white">Your details are valid but were not sent</strong>: online enquiries are switched off in this preview. Please contact the team directly:</p>
          <div className="grid grid-cols-2 gap-2">
            <a href={developer.phoneHref} className="btn-gold"><Phone size={16} strokeWidth={1.5} /> Call</a>
            <a href={whatsapp} target="_blank" rel="noopener" className="btn-line"><MessageCircle size={16} strokeWidth={1.5} /> WhatsApp</a>
          </div>
        </div>
      )}
      {status.kind === "error" && <p role="alert" className="field-err">{status.message}</p>}
    </form>
  );
}
