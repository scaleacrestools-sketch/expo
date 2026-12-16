"use client";

import { ArrowRight, Phone } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { ChoiceChips, Field, inputClass } from "@/components/ui/Field";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import { createLead } from "@/lib/placement-track/api";
import { sourceUrl } from "@/lib/placement-track/attribution";
import { EVENTS, track } from "@/lib/placement-track/analytics";
import { CONTACT } from "@/lib/placement-track/config";

const empty = { fullName: "", email: "", phone: "", qualification: "", collegeName: "", gender: "", fieldOfInterest: "" };
type Key = keyof typeof empty;

const INTERESTS = [
  { value: "investment-banking", label: "Investment Banking" },
  { value: "equity-research", label: "Equity Research" },
];

/**
 * The site-wide enquiry / callback form, same fields, rules and createLead payload as the live modal.
 * `formTitle` = the title the opener passes (e.g. "Request a Callback for IB & Equity Research Program.").
 * Success → /thankyou (live behaviour).
 */
export function EnquiryModal({ open, onClose, formTitle, title, description }: { open: boolean; onClose: () => void; formTitle: string; title: string; description?: string }) {
  const router = useRouter();
  const toast = useToast();
  const [v, setV] = useState(empty);
  const [errors, setErrors] = useState<Partial<Record<Key, string>>>({});
  const [busy, setBusy] = useState(false);
  const inFlight = useRef(false);

  const onText = (k: Key, raw: string) => {
    let val = raw;
    if (k === "fullName" || k === "collegeName") val = raw.replace(/[^a-zA-Z\s.-]/g, "");
    if (k === "phone") val = raw.replace(/\D/g, "").slice(0, 10);
    setV((s) => ({ ...s, [k]: val }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
  };

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (inFlight.current) return;
    const t: Partial<Record<Key, string>> = {};
    if (!v.fullName.trim()) t.fullName = "Full name is required";
    else if (!/^[a-zA-Z\s.-]+$/.test(v.fullName)) t.fullName = "Name can only contain letters";
    if (!v.email.trim()) t.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(v.email)) t.email = "Invalid email format";
    if (!v.phone.trim()) t.phone = "Phone number is required";
    else if (v.phone.length !== 10) t.phone = "Phone number must be exactly 10 digits";
    else if (!/^[6-9]\d{9}$/.test(v.phone)) t.phone = "Invalid Indian mobile number";
    if (!v.qualification.trim()) t.qualification = "Qualification is required";
    if (!v.collegeName.trim()) t.collegeName = "College name is required";
    if (!v.gender) t.gender = "Please select gender";
    if (!v.fieldOfInterest) t.fieldOfInterest = "Please select field of interest";
    setErrors(t);
    if (Object.keys(t).length) {
      toast.error("Please fill all required fields correctly.");
      return;
    }
    inFlight.current = true;
    setBusy(true);
    try {
      await createLead({
        formTitle,
        sourceOfLead: new URLSearchParams(window.location.search).get("source") || sourceUrl(),
        fullName: v.fullName.trim(),
        email: v.email.trim().toLowerCase(),
        phoneNumber: v.phone.trim(),
        highestQualification: v.qualification.trim(),
        collegeName: v.collegeName.trim(),
        gender: v.gender,
        fieldOfInterest: v.fieldOfInterest,
      });
      track(EVENTS.enquirySubmit, { form: formTitle });
      setV(empty);
      onClose();
      router.push("/thankyou");
    } catch (err) {
      console.error("Error submitting form:", err);
      toast.error("Something went wrong. Please try again.");
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  }

  const text = (k: Key, label: string, placeholder: string, extra: Partial<React.ComponentProps<"input">> = {}) => (
    <Field id={`enq-${k}`} label={label} error={errors[k]}>
      <input
        id={`enq-${k}`}
        className={inputClass(errors[k])}
        placeholder={placeholder}
        value={v[k]}
        onChange={(e) => onText(k, e.target.value)}
        aria-invalid={!!errors[k] || undefined}
        aria-describedby={errors[k] ? `enq-${k}-error` : undefined}
        {...extra}
      />
    </Field>
  );

  return (
    <Modal open={open} onClose={onClose} title={title} description={description ?? "Leave your details and a Finsckool counsellor will call you back."} size="lg">
      <form onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-2">
        {text("fullName", "Full name", "Full Name", { autoComplete: "name" })}
        {text("phone", "Phone number", "10-digit mobile", { inputMode: "numeric", autoComplete: "tel-national" })}
        <div className="sm:col-span-2">{text("email", "Email", "Email Address", { type: "email", inputMode: "email", autoComplete: "email" })}</div>
        {text("qualification", "Highest education", "e.g. B.Com, MBA")}
        {text("collegeName", "College name", "College Name")}
        <Field id="enq-gender" label="Gender" error={errors.gender} group>
          <ChoiceChips
            name="enq-gender"
            options={["Male", "Female"]}
            value={v.gender ? v.gender[0].toUpperCase() + v.gender.slice(1) : undefined}
            onChange={(x) => {
              setV((s) => ({ ...s, gender: (x as string).toLowerCase() }));
              setErrors((e) => ({ ...e, gender: undefined }));
            }}
            error={errors.gender}
          />
        </Field>
        <Field id="enq-fieldOfInterest" label="Field of interest" error={errors.fieldOfInterest} group>
          <ChoiceChips
            name="enq-interest"
            options={INTERESTS.map((i) => i.label)}
            value={INTERESTS.find((i) => i.value === v.fieldOfInterest)?.label}
            onChange={(x) => {
              setV((s) => ({ ...s, fieldOfInterest: INTERESTS.find((i) => i.label === x)!.value }));
              setErrors((e) => ({ ...e, fieldOfInterest: undefined }));
            }}
            error={errors.fieldOfInterest}
          />
        </Field>
        <div className="sm:col-span-2">
          <Button type="submit" size="lg" loading={busy} disabled={busy} className="w-full" iconRight={<ArrowRight className="h-4 w-4" aria-hidden />}>
            {busy ? "Sending…" : "Request a callback"}
          </Button>
          <p className="mt-3 text-center text-xs text-ink-500">
            Prefer to call?{" "}
            <a href={CONTACT.phoneHref} className="inline-flex items-center gap-1 font-semibold text-ink-900 underline decoration-gold-500 underline-offset-4">
              <Phone className="h-3 w-3" aria-hidden />
              {CONTACT.phoneDisplay}
            </a>
          </p>
        </div>
      </form>
    </Modal>
  );
}
