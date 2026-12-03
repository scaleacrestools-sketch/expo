"use client";
import * as React from "react";
import { CheckCircle2, Loader2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { brand } from "@/config/brand";

const businessTypes = ["Real Estate Developer", "Channel Partner", "Brokerage", "Marketing Agency", "Call Centre", "Other"];
const volumes = ["Below 500", "500–1,000", "1,000–5,000", "5,000–10,000", "Above 10,000"];
const times = ["Morning (9 AM – 12 PM)", "Afternoon (12 PM – 4 PM)", "Evening (4 PM – 7 PM)"];

type Values = {
  name: string; email: string; phone: string; company: string; businessType: string; volume: string; time: string; notes: string; consent: boolean;
};
const empty: Values = { name: "", email: "", phone: "", company: "", businessType: "", volume: "", time: "", notes: "", consent: false };

function validate(v: Values) {
  const e: Partial<Record<keyof Values, string>> = {};
  if (v.name.trim().length < 2) e.name = "Please enter your full name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email)) e.email = "Please enter a valid work email.";
  if (!/^[+\d][\d\s\-()]{7,}$/.test(v.phone)) e.phone = "Please enter a valid phone number.";
  if (v.company.trim().length < 2) e.company = "Please enter your company name.";
  if (!v.businessType) e.businessType = "Select a business type.";
  if (!v.volume) e.volume = "Select your monthly lead volume.";
  if (!v.time) e.time = "Select a preferred time.";
  if (!v.consent) e.consent = "Consent is required to contact you.";
  return e;
}

const field = "h-10 w-full rounded-[8px] border border-line bg-white px-3 text-sm text-ink placeholder:text-ink-3 focus:border-purple focus:outline-none focus:ring-2 focus:ring-purple/20";
const label = "mb-1.5 block text-[13px] font-medium text-ink";

export function DemoForm({ onDone }: { onDone?: () => void }) {
  const [v, setV] = React.useState<Values>(empty);
  const [errors, setErrors] = React.useState<Partial<Record<keyof Values, string>>>({});
  const [status, setStatus] = React.useState<"idle" | "loading" | "success" | "error">("idle");
  const simulated = brand.form.mode === "simulated";
  const set = (k: keyof Values) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setV((s) => ({ ...s, [k]: e.target.type === "checkbox" ? (e.target as HTMLInputElement).checked : e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate(v);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setStatus("loading");
    try {
      if (simulated) {
        await new Promise((r) => setTimeout(r, 1100));
        setStatus("success");
        return;
      }
      const body = new URLSearchParams({ "form-name": brand.form.netlifyFormName, ...Object.fromEntries(Object.entries(v).map(([k, x]) => [k, String(x)])) });
      const res = await fetch("/", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: body.toString() });
      if (!res.ok) throw new Error(`Form submission failed (${res.status})`);
      setStatus("success");
    } catch {
      setStatus("error");
    }
  };

  if (status === "success") {
    return (
      <div className="px-6 py-10 text-center" data-testid="demo-success">
        <CheckCircle2 className="mx-auto text-success" size={40} />
        <h3 className="t-h4 mt-4">Request received</h3>
        <p className="t-small mt-2 text-ink-2">Thank you, {v.name.split(" ")[0]}. Our team will reach out at your preferred time.</p>
        {simulated && (
          <p className="mt-4 inline-block rounded-md bg-amber-50 px-3 py-1.5 text-[12px] font-medium text-amber-800">
            Preview mode — this submission was simulated and not sent anywhere.
          </p>
        )}
        <div className="mt-6">
          <Button variant="secondary" onClick={onDone}>Close</Button>
        </div>
      </div>
    );
  }

  return (
    <form
      name={brand.form.netlifyFormName}
      method="POST"
      data-netlify="true"
      data-netlify-honeypot="bot-field"
      onSubmit={submit}
      noValidate
      className="px-5 py-5 sm:px-6"
      data-testid="demo-form"
    >
      <input type="hidden" name="form-name" value={brand.form.netlifyFormName} />
      <p className="hidden"><label>Don’t fill this out: <input name="bot-field" /></label></p>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className={label} htmlFor="f-name">Full Name</label>
          <input id="f-name" name="name" className={field} value={v.name} onChange={set("name")} autoComplete="name" aria-invalid={!!errors.name} />
          {errors.name && <p className="mt-1 text-[12px] text-error">{errors.name}</p>}
        </div>
        <div>
          <label className={label} htmlFor="f-email">Work Email</label>
          <input id="f-email" name="email" type="email" className={field} value={v.email} onChange={set("email")} autoComplete="email" inputMode="email" aria-invalid={!!errors.email} />
          {errors.email && <p className="mt-1 text-[12px] text-error">{errors.email}</p>}
        </div>
        <div>
          <label className={label} htmlFor="f-phone">Phone Number</label>
          <input id="f-phone" name="phone" type="tel" className={field} value={v.phone} onChange={set("phone")} autoComplete="tel" inputMode="tel" aria-invalid={!!errors.phone} />
          {errors.phone && <p className="mt-1 text-[12px] text-error">{errors.phone}</p>}
        </div>
        <div>
          <label className={label} htmlFor="f-company">Company Name</label>
          <input id="f-company" name="company" className={field} value={v.company} onChange={set("company")} autoComplete="organization" aria-invalid={!!errors.company} />
          {errors.company && <p className="mt-1 text-[12px] text-error">{errors.company}</p>}
        </div>
        <div>
          <label className={label} htmlFor="f-type">Business Type</label>
          <select id="f-type" name="businessType" className={field} value={v.businessType} onChange={set("businessType")} aria-invalid={!!errors.businessType}>
            <option value="">Select…</option>
            {businessTypes.map((b) => <option key={b}>{b}</option>)}
          </select>
          {errors.businessType && <p className="mt-1 text-[12px] text-error">{errors.businessType}</p>}
        </div>
        <div>
          <label className={label} htmlFor="f-volume">Monthly Lead Volume</label>
          <select id="f-volume" name="volume" className={field} value={v.volume} onChange={set("volume")} aria-invalid={!!errors.volume}>
            <option value="">Select…</option>
            {volumes.map((b) => <option key={b}>{b}</option>)}
          </select>
          {errors.volume && <p className="mt-1 text-[12px] text-error">{errors.volume}</p>}
        </div>
        <div className="sm:col-span-2">
          <label className={label} htmlFor="f-time">Preferred Communication Time</label>
          <select id="f-time" name="time" className={field} value={v.time} onChange={set("time")} aria-invalid={!!errors.time}>
            <option value="">Select…</option>
            {times.map((b) => <option key={b}>{b}</option>)}
          </select>
          {errors.time && <p className="mt-1 text-[12px] text-error">{errors.time}</p>}
        </div>
        <div className="sm:col-span-2">
          <label className={label} htmlFor="f-notes">Additional Requirements</label>
          <textarea id="f-notes" name="notes" rows={3} className={`${field} h-auto py-2`} value={v.notes} onChange={set("notes")} placeholder="Projects, languages, CRM in use…" />
        </div>
        <div className="sm:col-span-2">
          <label className="flex items-start gap-2.5 text-[13px] text-ink-2">
            <input type="checkbox" name="consent" className="mt-0.5 h-4 w-4 accent-purple" checked={v.consent} onChange={set("consent")} aria-invalid={!!errors.consent} />
            <span>I agree to be contacted by {brand.name} about a product demonstration. Contact details are used only for this request.</span>
          </label>
          {errors.consent && <p className="mt-1 text-[12px] text-error">{errors.consent}</p>}
        </div>
      </div>
      {status === "error" && (
        <div className="mt-4 flex items-center gap-2 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-[13px] text-red-800" role="alert">
          <AlertCircle size={16} /> Something went wrong while sending your request. Please try again.
        </div>
      )}
      <div className="mt-5 flex flex-col-reverse items-stretch gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="t-micro text-ink-3">{simulated ? "Preview mode: submissions are simulated." : "Submitted securely via Netlify Forms."}</p>
        <Button type="submit" size="lg" disabled={status === "loading"} data-testid="demo-submit">
          {status === "loading" ? (<><Loader2 className="animate-spin" size={16} /> Sending…</>) : "Request Demo"}
        </Button>
      </div>
    </form>
  );
}
