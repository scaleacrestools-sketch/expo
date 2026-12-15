"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { enquirySchema, fieldErrors, type FieldErrors } from "@/lib/enquiry";
import { enquiryTypes } from "@/content/services";
import { site, telHref, mailHref } from "@/content/site";
import { track } from "./client";
import { Arrow } from "./icons";

type State = { kind: "idle" | "sending" } | { kind: "ok" } | { kind: "unavailable" | "error"; message: string };

const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "gclid", "fbclid"];

export function EnquiryForm({ defaultType = "", compact = false }: { defaultType?: string; compact?: boolean }) {
  const [state, setState] = useState<State>({ kind: "idle" });
  const [errors, setErrors] = useState<FieldErrors>({});
  const started = useRef(Date.now());
  const formRef = useRef<HTMLFormElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);

  useEffect(() => { started.current = Date.now(); }, []);
  useEffect(() => { if (state.kind !== "idle" && state.kind !== "sending") statusRef.current?.focus(); }, [state]);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const params = new URLSearchParams(window.location.search);
    const utm: Record<string, string> = {};
    UTM_KEYS.forEach((k) => { const v = params.get(k); if (v) utm[k] = v; });
    const payload = {
      name: String(fd.get("name") ?? ""),
      email: String(fd.get("email") ?? ""),
      phone: String(fd.get("phone") ?? ""),
      company: String(fd.get("company") ?? ""),
      enquiryType: String(fd.get("enquiryType") ?? ""),
      city: String(fd.get("city") ?? ""),
      eventDate: String(fd.get("eventDate") ?? ""),
      message: String(fd.get("message") ?? ""),
      consent: fd.get("consent") === "on",
      website: String(fd.get("website") ?? ""),
      source: window.location.pathname,
      utm,
      startedAt: started.current,
    };
    const parsed = enquirySchema.safeParse(payload);
    if (!parsed.success) {
      const errs = fieldErrors(parsed.error);
      setErrors(errs);
      const first = Object.keys(errs)[0];
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setErrors({});
    setState({ kind: "sending" });
    try {
      const res = await fetch("/api/enquiry", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setState({ kind: "ok" });
        track("generate_lead", { enquiry_type: payload.enquiryType, page_path: payload.source });
        formRef.current?.reset();
      } else if (res.status === 422 && data.errors) {
        setErrors(data.errors);
        setState({ kind: "idle" });
      } else if (res.status === 503) {
        setState({ kind: "unavailable", message: data.message ?? "Online enquiries are not switched on yet." });
      } else {
        setState({ kind: "error", message: data.message ?? "Something went wrong. Please try again, or call or email us." });
      }
    } catch {
      setState({ kind: "error", message: "We could not reach the server. Please check your connection, or call or email us." });
    }
  }

  if (state.kind === "ok") {
    return (
      <div className="notice notice--ok" role="status" tabIndex={-1} ref={statusRef}>
        <h3>Thank you. Your enquiry has reached us.</h3>
        <p>Our team will get back to you shortly. For anything urgent, call <a className="text-link" href={telHref()} data-track="phone">{site.phones[0].display}</a>.</p>
      </div>
    );
  }

  const err = (k: keyof FieldErrors) => (errors[k] ? { "aria-invalid": true, "aria-describedby": `${k}-error` } : {});
  const msg = (k: keyof FieldErrors) => errors[k] && <span id={`${k}-error`} className="field__error">{errors[k]}</span>;

  return (
    <form ref={formRef} className="form" onSubmit={onSubmit} noValidate aria-describedby="form-note">
      {(state.kind === "unavailable" || state.kind === "error") && (
        <div className="notice notice--error" role="alert" tabIndex={-1} ref={statusRef}>
          <h3>Your enquiry was not sent.</h3>
          <p>{state.message} Please call <a className="text-link" href={telHref()} data-track="phone">{site.phones[0].display}</a> or <a className="text-link" href={mailHref("Event enquiry")} data-track="email">email {site.email}</a>.</p>
        </div>
      )}
      <p id="form-note" className="muted" style={{ fontSize: "var(--fs-small)" }}>Fields marked <span className="req" style={{ color: "var(--coral-ink)" }}>*</span> are required.</p>
      <div className="form__row form__row--2">
        <div className="field"><label htmlFor="f-name">Full name <span className="req">*</span></label><input id="f-name" name="name" autoComplete="name" required {...err("name")} />{msg("name")}</div>
        <div className="field"><label htmlFor="f-company">Company or organisation</label><input id="f-company" name="company" autoComplete="organization" /></div>
      </div>
      <div className="form__row form__row--2">
        <div className="field"><label htmlFor="f-email">Email address <span className="req">*</span></label><input id="f-email" name="email" type="email" autoComplete="email" inputMode="email" required {...err("email")} />{msg("email")}</div>
        <div className="field"><label htmlFor="f-phone">Phone number <span className="req">*</span></label><input id="f-phone" name="phone" type="tel" autoComplete="tel" inputMode="tel" required {...err("phone")} />{msg("phone")}</div>
      </div>
      <div className="form__row form__row--2">
        <div className="field">
          <label htmlFor="f-type">Enquiry about <span className="req">*</span></label>
          <select id="f-type" name="enquiryType" defaultValue={defaultType} required {...err("enquiryType")}>
            <option value="" disabled>Choose one</option>
            {enquiryTypes.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
          {msg("enquiryType")}
        </div>
        {!compact && <div className="field"><label htmlFor="f-city">City of the event</label><input id="f-city" name="city" autoComplete="address-level2" /></div>}
      </div>
      {!compact && <div className="field"><label htmlFor="f-date">Expected date or month</label><input id="f-date" name="eventDate" placeholder="For example, March 2027" /></div>}
      <div className="field"><label htmlFor="f-message">Tell us about your event <span className="req">*</span></label><textarea id="f-message" name="message" required {...err("message")} />{msg("message")}</div>
      <div className="hp" aria-hidden="true"><label htmlFor="f-website">Website</label><input id="f-website" name="website" tabIndex={-1} autoComplete="off" /></div>
      <div>
        <label className="consent" htmlFor="f-consent">
          <input id="f-consent" name="consent" type="checkbox" required {...err("consent")} />
          <span>I agree that {site.name} may contact me by phone or email about this enquiry. Read our <Link className="text-link" href="/privacy-policy">privacy policy</Link>.</span>
        </label>
        {msg("consent")}
      </div>
      <div>
        <button type="submit" className="btn btn--primary" disabled={state.kind === "sending"} aria-busy={state.kind === "sending"}>
          {state.kind === "sending" ? <><span className="spinner" aria-hidden="true" /> Sending…</> : <>Send enquiry <Arrow /></>}
        </button>
      </div>
    </form>
  );
}
