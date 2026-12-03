"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import { MessageCircle, Phone, X } from "lucide-react";
import { developer, flags, project } from "@/data/project";
import { readUtm } from "@/lib/utm";

type Status = { kind: "idle" | "sending" } | { kind: "error"; message: string } | { kind: "sent" };

const CALLBACK_TIMES = ["Morning (10am – 1pm)", "Afternoon (1pm – 4pm)", "Evening (4pm – 7pm)"];

/**
 * Enquiry form. Submission is disabled until the client approves lead capture
 * (NEXT_PUBLIC_LEAD_CAPTURE_ENABLED=true) and provides a real endpoint
 * (NEXT_PUBLIC_LEAD_ENDPOINT). A success message is shown only after the
 * endpoint confirms receipt; nothing is faked.
 */
export function EnquiryDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const live = flags.leadCaptureEnabled && Boolean(flags.leadEndpoint);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!live) return;
    const data = Object.fromEntries(new FormData(e.currentTarget).entries());
    setStatus({ kind: "sending" });
    try {
      const res = await fetch(flags.leadEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, project: project.name, attribution: readUtm(), page: window.location.href }),
      });
      if (!res.ok) throw new Error(`Request failed (${res.status})`);
      setStatus({ kind: "sent" });
    } catch {
      setStatus({ kind: "error", message: `We could not send your enquiry. Please call ${developer.phoneDisplay}.` });
    }
  }

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      aria-labelledby="enquiry-title"
      className="enquiry-dialog m-auto w-[min(36rem,calc(100vw-2rem))] max-h-[calc(100svh-2rem)] overflow-y-auto bg-ink p-0 text-cream backdrop:bg-ink/80"
    >
      <div className="flex flex-col gap-6 border border-cream/15 p-6 sm:p-10">
        <div className="flex items-start justify-between gap-6">
          <div>
            <p className="eyebrow"><span aria-hidden className="eyebrow-rule" />Ellington 86</p>
            <h2 id="enquiry-title" className="mt-3 font-display text-3xl">Schedule a visit</h2>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="icon-btn">
            <X size={22} strokeWidth={1.25} />
          </button>
        </div>

        {!live && (
          <p role="note" className="border-l-2 border-gold pl-4 text-sm leading-relaxed text-cream/80">
            Online enquiries are not active yet. To arrange a visit, please call or message the SID Realtech team directly.
          </p>
        )}

        {status.kind === "sent" ? (
          <p role="status" className="text-cream/85">Thank you. Your enquiry has been received by SID Realtech.</p>
        ) : (
          <form onSubmit={submit} className="grid gap-4" aria-describedby="consent-text">
            <fieldset disabled={!live || status.kind === "sending"} className="grid gap-4 disabled:opacity-60">
              <label className="field">
                <span>Name</span>
                <input name="name" required autoComplete="name" />
              </label>
              <label className="field">
                <span>Phone</span>
                <input name="phone" required type="tel" inputMode="tel" autoComplete="tel" pattern="[0-9+\s-]{8,16}" />
              </label>
              <label className="field">
                <span>Email</span>
                <input name="email" type="email" autoComplete="email" />
              </label>
              <label className="field">
                <span>Preferred callback time</span>
                <select name="callbackTime" defaultValue="">
                  <option value="" disabled>Select a time</option>
                  {CALLBACK_TIMES.map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </label>
              <label className="flex items-start gap-3 text-xs leading-relaxed text-cream/65">
                <input name="consent" type="checkbox" required className="mt-1 accent-[#ac843e]" />
                <span id="consent-text">
                  I consent to receive calls, SMS, emails, and WhatsApp messages from SID Realtech and its representatives
                  regarding project information and offers, overriding DNC/NDNC preferences.
                </span>
              </label>
              <button type="submit" className="btn-solid justify-center">
                {status.kind === "sending" ? "Sending…" : "Request a callback"}
              </button>
            </fieldset>
            {status.kind === "error" && <p role="alert" className="text-sm text-red-300">{status.message}</p>}
          </form>
        )}

        <div className="flex flex-wrap gap-3 border-t border-cream/10 pt-6">
          <a href={developer.phoneHref} className="btn-outline"><Phone size={16} strokeWidth={1.5} /> {developer.phoneDisplay}</a>
          <a href={developer.whatsappHref} target="_blank" rel="noopener" className="btn-outline">
            <MessageCircle size={16} strokeWidth={1.5} /> WhatsApp
          </a>
        </div>
      </div>
    </dialog>
  );
}
