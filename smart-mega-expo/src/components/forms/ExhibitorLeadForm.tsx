"use client";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { INSTITUTION_TYPES, exhibitorLeadSchema } from "@/lib/validation";
import { track } from "@/lib/tracking";
import { whatsappLink } from "@/data/site";
import { cities } from "@/data/events";
import { Consent, DemoNotice, Field, FormError, Honeypot, SubmitButton, formToObject, useFormSubmit } from "./FormKit";

export function ExhibitorLeadForm({ eventId, defaultCity = "Agra", defaultStall, defaultPackage }: { eventId?: string; defaultCity?: string; defaultStall?: number; defaultPackage?: "basic" | "corner" | "double" | "custom" }) {
  const { errors, state, result, formError, submit } = useFormSubmit(exhibitorLeadSchema, "/api/exhibitor-leads", (r) => {
    if (r.mode === "live" && r.stored) track("exhibitor_enquiry_submitted", { event_edition: eventId ?? "" }, String(r.trackingEventId ?? ""));
  });
  if (state === "done" && result) {
    return result.mode === "demo" ? (
      <DemoNotice what="your enquiry has not reached the organiser and no stall has been held">
        <a className="btn btn-wa mt-3" target="_blank" rel="noopener noreferrer" href={whatsappLink("Hello, I would like to enquire about booking a stall at the Smart Mega School Admission Expo.")} onClick={() => track("whatsapp_clicked", { placement: "exhibitor_preview" })}>Enquire on WhatsApp instead</a>
      </DemoNotice>
    ) : (
      <div role="status" className="rounded-[var(--radius-card)] border border-success/40 bg-success/5 p-6">
        <CheckCircle2 className="text-success" size={36} aria-hidden />
        <h3 className="mt-2 text-2xl">Enquiry received</h3>
        <p className="mt-1 text-ink-2">Reference {String(result.leadId)}. The organiser&rsquo;s team will call you about availability. No stall is held until the ₹5,000 token is received and confirmed by the organiser.</p>
      </div>
    );
  }
  return (
    <form noValidate onSubmit={(e) => { e.preventDefault(); track("stall_booking_started", { event_edition: eventId ?? "" }); submit({ ...formToObject(e.currentTarget), eventId }); }} className="relative grid gap-4">
      <Honeypot />
      <fieldset>
        <legend className="label">Preferred stall package <span aria-hidden className="text-orange-text">*</span></legend>
        <div className="mt-1 grid grid-cols-2 gap-2 min-[480px]:grid-cols-3">
          {[["basic", "Basic", "₹33,898 + 18% GST = ₹40,000"], ["corner", "Premium", "₹38,136 + 18% GST = ₹45,000"], ["double", "Double", "₹67,796 + 18% GST = ₹80,000"], ["custom", "Customised", "Price on request"], ["guidance", "Need guidance", "We will call you"]].map(([v, l, price]) => (
            <label key={v} className="flex min-h-[58px] cursor-pointer flex-col items-center justify-center rounded-md border border-[#c9d1e4] px-2 py-1.5 text-center text-sm font-bold leading-tight text-indigo has-[:checked]:border-indigo has-[:checked]:bg-indigo has-[:checked]:text-white">
              <input type="radio" name="stallPackage" value={v} defaultChecked={v === (defaultPackage ?? "basic")} className="sr-only" />{l}<span className="mt-0.5 text-[0.7rem] font-semibold opacity-85">{price}</span>
            </label>
          ))}
        </div>
        {errors.stallPackage && <p className="field-error" role="alert">{errors.stallPackage}</p>}
      </fieldset>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Your name" name="name" error={errors.name}>{(p) => <input {...p} className="input" autoComplete="name" />}</Field>
        <Field label="School / institution" name="institution" error={errors.institution}>{(p) => <input {...p} className="input" autoComplete="organization" />}</Field>
        <Field label="Designation" name="designation" error={errors.designation}>{(p) => <input {...p} className="input" autoComplete="organization-title" />}</Field>
        <Field label="Institution type" name="institutionType" error={errors.institutionType}>{(p) => (
          <select {...p} className="input" defaultValue=""><option value="" disabled>Select</option>{INSTITUTION_TYPES.map((c) => <option key={c}>{c}</option>)}</select>
        )}</Field>
        <Field label="Mobile number" name="mobile" error={errors.mobile}>{(p) => <input {...p} className="input" type="tel" inputMode="numeric" autoComplete="tel-national" placeholder="10-digit mobile" />}</Field>
        <Field label="Email address" name="email" error={errors.email}>{(p) => <input {...p} className="input" type="email" autoComplete="email" />}</Field>
        <Field label="Your city" name="city" error={errors.city}>{(p) => <input {...p} className="input" autoComplete="address-level2" />}</Field>
        <Field label="Exhibition city" name="preferredCity" error={errors.preferredCity}>{(p) => (
          <select {...p} className="input" defaultValue={defaultCity}>{cities.map((c) => <option key={c.slug} value={c.name}>{c.name}{c.phase > 1 ? " (planned – register interest)" : ""}</option>)}</select>
        )}</Field>
        <Field label="Number of stalls" name="stallCount" error={errors.stallCount}>{(p) => <input {...p} className="input" type="number" min={1} max={10} defaultValue={1} />}</Field>
        <Field label="Preferred stall number" name="preferredStall" optional error={errors.preferredStall} hint="Stall numbers are allotted on full payment, first come, first served.">{(p) => <input {...p} className="input" type="number" min={1} max={45} defaultValue={defaultStall ?? ""} />}</Field>
      </div>
      <Field label="Additional requirements" name="requirements" optional error={errors.requirements}>{(p) => <textarea {...p} className="input" rows={3} placeholder="Branding extras, adjoining stalls, questions…" />}</Field>
      <Consent name="consentContact" required error={errors.consentContact}>I agree that Smart Vision – Event &amp; Promotions may contact me by phone, email or WhatsApp about this enquiry. I have read the <Link href="/privacy-policy" className="underline">privacy policy</Link>.</Consent>
      <FormError message={formError} />
      <SubmitButton state={state}>Submit Booking Form</SubmitButton>
      <p className="text-center text-xs text-ink-2">An enquiry does not hold a stall. A stall is held for 7 days once the ₹5,000 token is received.</p>
    </form>
  );
}
