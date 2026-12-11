"use client";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { SPONSOR_CATEGORIES, cityInterestSchema, sponsorEnquirySchema } from "@/lib/validation";
import { track } from "@/lib/tracking";
import { whatsappLink } from "@/data/site";
import { cities } from "@/data/events";
import { Consent, DemoNotice, Field, FormError, Honeypot, SubmitButton, formToObject, useFormSubmit } from "./FormKit";

export function SponsorForm({ defaultCity = "Agra" }: { defaultCity?: string }) {
  const { errors, state, result, formError, submit } = useFormSubmit(sponsorEnquirySchema, "/api/sponsor-enquiries", (r) => {
    if (r.mode === "live" && r.stored) track("sponsorship_enquiry_submitted", {}, String(r.trackingEventId ?? ""));
  });
  if (state === "done" && result) {
    return result.mode === "demo" ? (
      <DemoNotice what="your sponsorship enquiry has not reached the organiser">
        <a className="btn btn-navy mt-3" target="_blank" rel="noopener noreferrer" href={whatsappLink("Hello, I would like to discuss sponsorship at the Smart Mega School Admission Expo.")} onClick={() => track("whatsapp_clicked", { placement: "sponsor_preview" })}>Discuss on WhatsApp instead</a>
      </DemoNotice>
    ) : (
      <div role="status" className="rounded-[var(--radius-card)] border border-success/40 bg-success/5 p-6">
        <CheckCircle2 className="text-success" size={36} aria-hidden />
        <h3 className="mt-2 text-2xl">Enquiry received</h3>
        <p className="mt-1 text-ink-2">Reference {String(result.enquiryId)}. The organiser will contact you with the options available.</p>
      </div>
    );
  }
  return (
    <form noValidate onSubmit={(e) => { e.preventDefault(); submit(formToObject(e.currentTarget)); }} className="relative grid gap-4">
      <Honeypot />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Your name" name="name" error={errors.name}>{(p) => <input {...p} className="input" autoComplete="name" />}</Field>
        <Field label="Company" name="company" error={errors.company}>{(p) => <input {...p} className="input" autoComplete="organization" />}</Field>
        <Field label="Designation" name="designation" error={errors.designation}>{(p) => <input {...p} className="input" />}</Field>
        <Field label="Product or service category" name="category" error={errors.category}>{(p) => (
          <select {...p} className="input" defaultValue=""><option value="" disabled>Select</option>{SPONSOR_CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
        )}</Field>
        <Field label="Phone number" name="mobile" error={errors.mobile}>{(p) => <input {...p} className="input" type="tel" inputMode="numeric" placeholder="10-digit mobile" />}</Field>
        <Field label="Email address" name="email" error={errors.email}>{(p) => <input {...p} className="input" type="email" autoComplete="email" />}</Field>
        <Field label="Preferred event city" name="preferredCity" error={errors.preferredCity}>{(p) => (
          <select {...p} className="input" defaultValue={defaultCity}>{cities.map((c) => <option key={c.slug} value={c.name}>{c.name}{c.phase > 1 ? " (planned)" : ""}</option>)}</select>
        )}</Field>
        <Field label="Sponsorship interest" name="interest" optional error={errors.interest}>{(p) => <input {...p} className="input" placeholder="e.g. zone presence, stage, carnival" />}</Field>
      </div>
      <Field label="Additional requirements" name="requirements" optional error={errors.requirements}>{(p) => <textarea {...p} className="input" rows={3} />}</Field>
      <Consent name="consentContact" required error={errors.consentContact}>I agree to be contacted about this enquiry. I have read the <Link href="/privacy-policy" className="underline">privacy policy</Link>.</Consent>
      <FormError message={formError} />
      <SubmitButton state={state}>Become a Sponsorship Partner</SubmitButton>
    </form>
  );
}

export function CityInterestForm({ citySlug, cityName }: { citySlug: string; cityName: string }) {
  const { errors, state, result, formError, submit } = useFormSubmit(cityInterestSchema, "/api/city-interest", (r) => {
    if (r.mode === "live" && r.stored) track("city_interest_submitted", { city: citySlug });
  });
  if (state === "done" && result) {
    return result.mode === "demo"
      ? <DemoNotice what={`your interest in ${cityName} has not been recorded`} />
      : <p role="status" className="rounded-md border border-success/40 bg-success/5 p-4 font-semibold text-success">Thank you. We will let you know when the {cityName} edition is announced.</p>;
  }
  return (
    <form noValidate onSubmit={(e) => { e.preventDefault(); submit({ ...formToObject(e.currentTarget), citySlug }); }} className="relative grid gap-4">
      <Honeypot />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Your name" name="name" error={errors.name}>{(p) => <input {...p} className="input" autoComplete="name" />}</Field>
        <Field label="Mobile number" name="mobile" error={errors.mobile}>{(p) => <input {...p} className="input" type="tel" inputMode="numeric" placeholder="10-digit mobile" />}</Field>
      </div>
      <Field label="I am a" name="role" error={errors.role}>{(p) => (
        <select {...p} className="input" defaultValue="Parent"><option>Parent</option><option>School</option><option>Sponsor</option></select>
      )}</Field>
      <Consent name="consentContact" required error={errors.consentContact}>Notify me when a {cityName} edition is announced.</Consent>
      <FormError message={formError} />
      <SubmitButton state={state}>Notify Me</SubmitButton>
    </form>
  );
}
