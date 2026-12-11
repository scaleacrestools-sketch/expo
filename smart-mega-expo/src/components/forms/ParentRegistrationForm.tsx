"use client";
import Image from "next/image";
import { useRef } from "react";
import { CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { CLASS_OPTIONS, SCHOOL_TYPE_OPTIONS, parentRegistrationSchema } from "@/lib/validation";
import { track } from "@/lib/tracking";
import { whatsappLink } from "@/data/site";
import { Consent, DemoNotice, Field, FormError, Honeypot, SubmitButton, formToObject, useFormSubmit } from "./FormKit";

export function ParentRegistrationForm({ eventId, eventName, days, compact, variant }: { eventId: string; eventName: string; days: string[]; compact?: boolean; variant?: "hero" }) {
  const started = useRef(false);
  const { errors, state, result, formError, submit } = useFormSubmit(parentRegistrationSchema, "/api/registrations", (r) => {
    // Conversion fires only for a real, stored registration — never in preview mode.
    if (r.mode === "live" && r.stored) track("parent_registration_completed", { event_edition: eventId }, String(r.trackingEventId ?? ""));
  });
  const onStart = () => { if (!started.current) { started.current = true; track("parent_registration_started", { event_edition: eventId }); } };

  if (state === "done" && result) {
    if (result.mode === "demo") {
      return (
        <DemoNotice what="no registration was created and no entry pass has been issued">
          <p className="mt-3 text-[0.95rem]">To register now, message the organiser on WhatsApp:</p>
          <a className="btn btn-wa mt-3" target="_blank" rel="noopener noreferrer" href={whatsappLink(`Hello, I would like to register my family for the ${eventName}.`)} onClick={() => track("whatsapp_clicked", { placement: "registration_preview" })}>Register on WhatsApp</a>
        </DemoNotice>
      );
    }
    return (
      <div role="status" className="status-ok p-6 text-center">
        <CheckCircle2 className="mx-auto text-success" size={40} aria-hidden />
        <h3 className="mt-3 text-2xl">You&rsquo;re registered</h3>
        <p className="mt-1 text-ink-2">Registration ID</p>
        <p className="font-[family-name:var(--font-head)] text-2xl font-bold tracking-wider text-indigo">{String(result.registrationId)}</p>
        {typeof result.qrDataUrl === "string" && <Image src={result.qrDataUrl} alt={`QR entry pass for registration ${String(result.registrationId)}`} width={220} height={220} unoptimized className="mx-auto mt-4 rounded-md border border-line" />}
        <p className="mt-4 text-sm text-ink-2">Show this QR code at the registration desk. Entry is free. Save a screenshot in case you are offline at the venue.</p>
      </div>
    );
  }

  if (variant === "hero") {
    // Compact hero version: same schema, endpoint and consent rules; the day defaults to "Either day".
    return (
      <form noValidate onFocus={onStart} onSubmit={(e) => { e.preventDefault(); submit({ ...formToObject(e.currentTarget), eventId, preferredDay: "Either day" }); }} className="relative grid gap-[0.6rem]">
        <Honeypot />
        <Field label="Parent's Full Name" name="name" error={errors.name}>{(p) => <input {...p} className="input" autoComplete="name" />}</Field>
        <div className="grid gap-[0.6rem] min-[420px]:grid-cols-2">
          <Field label="Mobile Number" name="mobile" error={errors.mobile}>{(p) => <input {...p} className="input" type="tel" inputMode="numeric" autoComplete="tel-national" placeholder="10-digit mobile" />}</Field>
          <Field label="Email Address" name="email" optional error={errors.email}>{(p) => <input {...p} className="input" type="email" autoComplete="email" />}</Field>
        </div>
        <Field label="City / Locality" name="locality" error={errors.locality}>{(p) => <input {...p} className="input" autoComplete="address-level2" />}</Field>
        <div className="grid gap-[0.6rem] min-[420px]:grid-cols-2">
          <Field label="Admission Sought For" name="classSought" error={errors.classSought}>{(p) => (
            <select {...p} className="input" defaultValue=""><option value="" disabled>Select class</option>{CLASS_OPTIONS.map((c) => <option key={c}>{c}</option>)}</select>
          )}</Field>
          <Field label="Preferred School Type" name="schoolType" error={errors.schoolType}>{(p) => (
            <select {...p} className="input" defaultValue=""><option value="" disabled>Select type</option>{SCHOOL_TYPE_OPTIONS.map((c) => <option key={c}>{c}</option>)}</select>
          )}</Field>
        </div>
        <div className="grid gap-1.5 pt-0.5">
          <Consent small name="consentEvent" required error={errors.consentEvent}>I agree to receive my entry pass and event updates (<Link href="/privacy-policy" className="text-plum underline">privacy policy</Link>).</Consent>
          <Consent small name="consentShare">Optional: share my enquiry with relevant exhibiting schools.</Consent>
        </div>
        <FormError message={formError} />
        <SubmitButton state={state}>Get Your Free Entry Pass</SubmitButton>
        <p className="text-center text-[0.8125rem] font-semibold text-[#4a4656]">Free Entry <span aria-hidden className="mx-1 text-gold">|</span> 30–31 January 2027</p>
      </form>
    );
  }

  return (
    <form noValidate onFocus={onStart} onSubmit={(e) => { e.preventDefault(); submit({ ...formToObject(e.currentTarget), eventId }); }} className="relative grid gap-4">
      <Honeypot />
      <div className={`grid gap-4 ${compact ? "" : "sm:grid-cols-2"}`}>
        <Field label="Parent's full name" name="name" error={errors.name}>{(p) => <input {...p} className="input" autoComplete="name" />}</Field>
        <Field label="Mobile number" name="mobile" error={errors.mobile}>{(p) => <input {...p} className="input" type="tel" inputMode="numeric" autoComplete="tel-national" placeholder="10-digit mobile" />}</Field>
        <Field label="City or locality" name="locality" error={errors.locality}>{(p) => <input {...p} className="input" autoComplete="address-level2" />}</Field>
        <Field label="Email address" name="email" optional error={errors.email}>{(p) => <input {...p} className="input" type="email" autoComplete="email" />}</Field>
        <Field label="Class for which admission is sought" name="classSought" error={errors.classSought}>{(p) => (
          <select {...p} className="input" defaultValue=""><option value="" disabled>Select a class</option>{CLASS_OPTIONS.map((c) => <option key={c}>{c}</option>)}</select>
        )}</Field>
        <Field label="Preferred school type" name="schoolType" error={errors.schoolType}>{(p) => (
          <select {...p} className="input" defaultValue=""><option value="" disabled>Select a type</option>{SCHOOL_TYPE_OPTIONS.map((c) => <option key={c}>{c}</option>)}</select>
        )}</Field>
      </div>
      <fieldset>
        <legend className="label">Preferred day <span aria-hidden className="text-orange-text">*</span></legend>
        <div className="mt-1 grid gap-2 sm:grid-cols-3">
          {[...days, "Either day"].map((d, i) => (
            <label key={d} className="flex min-h-[46px] cursor-pointer items-center gap-2 rounded-md border border-[#bdb6c6] px-3 text-sm font-semibold text-indigo has-[:checked]:border-plum has-[:checked]:bg-tint has-[:checked]:shadow-[inset_0_0_0_1px_#8f1d6d]">
              <input type="radio" name="preferredDay" value={d} defaultChecked={i === days.length} className="accent-[#8f1d6d]" />{d}
            </label>
          ))}
        </div>
        {errors.preferredDay && <p className="field-error" role="alert">{errors.preferredDay}</p>}
      </fieldset>
      <div className="grid gap-2.5 rounded-md bg-tint-2 p-4">
        <Consent name="consentEvent" required error={errors.consentEvent}>Send me my entry pass and updates about this event by SMS, WhatsApp or email.</Consent>
        <Consent name="consentShare">Optional: share my admission enquiry with relevant exhibiting schools so they can contact me.</Consent>
        <Consent name="consentMarketing">Optional: tell me about future Smart Mega exhibitions.</Consent>
      </div>
      <FormError message={formError} />
      <SubmitButton state={state}>Get Your Free Entry Pass</SubmitButton>
      <p className="text-center text-xs text-ink-2">We ask only for what is needed to issue your pass. See our <Link href="/privacy-policy" className="underline">privacy policy</Link>.</p>
    </form>
  );
}
