"use client";

import { ArrowRight, Lock, ShieldCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { ChoiceChips, Field, inputClass } from "@/components/ui/Field";
import { useToast } from "@/components/ui/Toast";
import { createLead, notifyPlacement } from "@/lib/placement-track/api";
import { sourceUrl, withAttribution } from "@/lib/placement-track/attribution";
import { EVENTS, track } from "@/lib/placement-track/analytics";
import { PT_APPLY_PATH, PT_FIELD_OF_INTEREST, PT_SIGNUP_FORM_TITLE } from "@/lib/placement-track/config";
import { PREFILL_KEY, writeJSON } from "@/lib/placement-track/storage";

type Errors = Partial<Record<"fullName" | "email" | "phone" | "gender", string>>;

/**
 * Hero sign-up. Same validation, payloads and redirect as the live form:
 * createLead(Sign up…) → fire-and-forget webhook {type:"sign-up"} → pt-prefill → /lp/placement-track/apply.
 */
export function SignupForm() {
  const router = useRouter();
  const toast = useToast();
  const [v, setV] = useState({ fullName: "", email: "", phone: "", gender: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);
  const inFlight = useRef(false);

  const set = (k: keyof typeof v, val: string) => {
    setV((s) => ({ ...s, [k]: val }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
  };

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (inFlight.current) return;
    const errs: Errors = {};
    if (v.fullName.trim().length < 2) errs.fullName = "We need your name";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email.trim())) errs.email = "That email doesn't look right";
    if (!/^[6-9]\d{9}$/.test(v.phone)) errs.phone = "Enter a 10-digit mobile number";
    if (!v.gender) errs.gender = "Pick one";
    setErrors(errs);
    if (Object.keys(errs).length) {
      document.getElementById(`signup-${Object.keys(errs)[0]}`)?.focus();
      track(EVENTS.signupError, { fields: Object.keys(errs).join(",") });
      return;
    }
    inFlight.current = true;
    setBusy(true);
    const email = v.email.trim().toLowerCase();
    try {
      await createLead({
        formTitle: PT_SIGNUP_FORM_TITLE,
        sourceOfLead: sourceUrl(),
        fullName: v.fullName.trim(),
        email,
        phoneNumber: v.phone,
        highestQualification: "Not provided",
        collegeName: "Not provided",
        gender: v.gender,
        fieldOfInterest: PT_FIELD_OF_INTEREST,
      });
    } catch (err) {
      console.error("Hero sign-up failed", err);
      toast.error("Something went wrong on our side. Please try once more.");
      track(EVENTS.signupError, { fields: "api" });
      inFlight.current = false;
      setBusy(false);
      return;
    }
    notifyPlacement({ type: "sign-up", name: v.fullName.trim(), phone: v.phone, email, sourceUrl: sourceUrl() }, { keepalive: true }).catch(() => undefined);
    writeJSON(PREFILL_KEY, { fullName: v.fullName.trim(), email, phone: v.phone, gender: v.gender === "male" ? "Male" : "Female" });
    track(EVENTS.signupSubmit, { location: "hero_form" });
    router.push(withAttribution(PT_APPLY_PATH));
  }

  return (
    <form
      id="signup"
      onSubmit={onSubmit}
      noValidate
      aria-labelledby="signup-title"
      className="relative w-full scroll-mt-28 rounded-[1.75rem] border border-white/60 bg-cream-50 p-5 shadow-[0_40px_80px_-30px_rgb(0_0_0/0.55)] ring-1 ring-black/5 xs:p-6 sm:p-8"
    >
      <div className="flex items-center justify-between gap-3">
        <p className="eyebrow text-gold-700!">
          <span className="relative flex h-2 w-2" aria-hidden>
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success-600/60 motion-reduce:hidden" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-success-600" />
          </span>
          Applications open
        </p>
        <span className="rounded-full bg-gold-100 px-2.5 py-1 text-[11px] font-semibold text-gold-800">Free to apply</span>
      </div>
      <h2 id="signup-title" className="mt-4 text-[26px] font-bold leading-[1.1] tracking-tight text-ink-900 sm:text-[30px]">
        Not another course. <span className="accent text-gold-700">Apply.</span>
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-ink-500">Sign up to start your application. A mentor reviews every one.</p>

      <div className="mt-6 grid gap-4">
        <Field id="signup-fullName" label="What should we call you?" error={errors.fullName}>
          <input
            id="signup-fullName"
            className={inputClass(errors.fullName)}
            placeholder="Your full name"
            autoComplete="name"
            value={v.fullName}
            onChange={(e) => set("fullName", e.target.value)}
            aria-invalid={!!errors.fullName || undefined}
            aria-describedby={errors.fullName ? "signup-fullName-error" : undefined}
          />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="signup-phone" label="WhatsApp number" error={errors.phone}>
            <div className="relative">
              <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center border-r border-line pl-4 pr-3 text-[15px] font-medium text-ink-500">
                +91
              </span>
              <input
                id="signup-phone"
                className={inputClass(errors.phone, "pl-[4.25rem] tabular")}
                placeholder="98765 43210"
                inputMode="numeric"
                autoComplete="tel-national"
                maxLength={10}
                value={v.phone}
                onChange={(e) => set("phone", e.target.value.replace(/\D/g, "").slice(0, 10))}
                aria-invalid={!!errors.phone || undefined}
                aria-describedby={errors.phone ? "signup-phone-error" : undefined}
              />
            </div>
          </Field>
          <Field id="signup-email" label="Email" error={errors.email}>
            <input
              id="signup-email"
              type="email"
              className={inputClass(errors.email)}
              placeholder="you@gmail.com"
              autoComplete="email"
              inputMode="email"
              value={v.email}
              onChange={(e) => set("email", e.target.value)}
              aria-invalid={!!errors.email || undefined}
              aria-describedby={errors.email ? "signup-email-error" : undefined}
            />
          </Field>
        </div>
        <Field id="signup-gender" label="Gender" error={errors.gender} group>
          <ChoiceChips
            name="signup-gender"
            options={["Male", "Female"]}
            value={v.gender ? (v.gender === "male" ? "Male" : "Female") : undefined}
            onChange={(x) => set("gender", (x as string).toLowerCase())}
            error={errors.gender}
            columns="grid grid-cols-2 gap-2 [&>label]:justify-center"
          />
        </Field>
      </div>

      <Button type="submit" variant="primary" size="lg" loading={busy} disabled={busy} className="mt-6 w-full" iconRight={<ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden />}>
        {busy ? "Creating your application…" : "Sign up & start my application"}
      </Button>
      <ul className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-ink-500">
        <li className="inline-flex items-center gap-1.5">
          <Lock className="h-3.5 w-3.5" aria-hidden /> Your details stay with Finsckool
        </li>
        <li className="inline-flex items-center gap-1.5">
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden /> No course purchase needed
        </li>
      </ul>
    </form>
  );
}
