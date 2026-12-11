"use client";
import { useId, useState, type ReactNode } from "react";
import type { z } from "zod";
import { Info, Loader2 } from "lucide-react";
import { flattenErrors, type FieldErrors } from "@/lib/validation";
import { getAttribution } from "@/lib/tracking";

export type SubmitOk = { ok: true; mode: "demo" | "live"; stored: boolean; [k: string]: unknown };
export type SubmitResult = SubmitOk | { ok: false; error: string; fieldErrors?: FieldErrors };

/** Shared submit logic: client validation with the same zod schema the server uses, then POST. */
export function useFormSubmit<S extends z.ZodTypeAny>(schema: S, endpoint: string, onSuccess?: (r: SubmitOk) => void) {
  const [errors, setErrors] = useState<FieldErrors>({});
  const [state, setState] = useState<"idle" | "submitting" | "done">("idle");
  const [result, setResult] = useState<SubmitOk | null>(null);
  const [formError, setFormError] = useState("");

  async function submit(raw: Record<string, unknown>) {
    setFormError("");
    const parsed = schema.safeParse(raw);
    if (!parsed.success) {
      const fe = flattenErrors(parsed.error);
      setErrors(fe);
      const first = Object.keys(fe)[0];
      if (first) (document.querySelector(`[name="${first}"]`) as HTMLElement | null)?.focus();
      return;
    }
    setErrors({});
    setState("submitting");
    try {
      const res = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...raw, attribution: getAttribution() }) });
      const data = (await res.json()) as SubmitResult;
      if (!res.ok || !data.ok) {
        setState("idle");
        if (!data.ok && data.fieldErrors) setErrors(data.fieldErrors);
        setFormError(!data.ok ? data.error : "Something went wrong. Please try again.");
        return;
      }
      setResult(data);
      setState("done");
      onSuccess?.(data);
    } catch {
      setState("idle");
      setFormError("We could not reach the server. Please check your connection and try again, or call us.");
    }
  }
  return { errors, state, result, formError, submit, reset: () => { setState("idle"); setResult(null); } };
}

export function formToObject(form: HTMLFormElement): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const el of Array.from(form.elements) as (HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement)[]) {
    if (!el.name) continue;
    if (el instanceof HTMLInputElement && el.type === "checkbox") out[el.name] = el.checked;
    else if (el instanceof HTMLInputElement && el.type === "radio") {
      if (el.checked) out[el.name] = el.value;
      else if (!(el.name in out)) out[el.name] = "";
    } else out[el.name] = el.value;
  }
  return out;
}

type ControlProps = { id: string; name: string; "aria-invalid": boolean; "aria-describedby"?: string };
export function Field({ label, name, error, optional, children, hint }: { label: string; name: string; error?: string; optional?: boolean; hint?: string; children: (p: ControlProps) => ReactNode }) {
  const id = useId();
  const describedBy = [error ? `${id}-e` : "", hint ? `${id}-h` : ""].filter(Boolean).join(" ") || undefined;
  return (
    <div className="field">
      <label htmlFor={id}>{label} {optional ? <span className="font-normal text-ink-2">(optional)</span> : <span aria-hidden className="text-magenta-text">*</span>}</label>
      {children({ id, name, "aria-invalid": Boolean(error), "aria-describedby": describedBy })}
      {hint && !error && <p id={`${id}-h`} className="mt-1 text-xs text-ink-2">{hint}</p>}
      {error && <p id={`${id}-e`} className="field-error" role="alert">{error}</p>}
    </div>
  );
}

export function Consent({ name, error, required, children }: { name: string; error?: string; required?: boolean; children: ReactNode }) {
  const id = useId();
  return (
    <div>
      <div className="flex items-start gap-3">
        <input id={id} name={name} type="checkbox" className="mt-0.5 h-5 w-5 shrink-0 accent-[#112b72]" aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-e` : undefined} />
        <label htmlFor={id} className="text-sm text-ink">{children} {required && <span aria-hidden className="text-magenta-text">*</span>}</label>
      </div>
      {error && <p id={`${id}-e`} className="field-error ml-8" role="alert">{error}</p>}
    </div>
  );
}

export function Honeypot() {
  return (
    <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
      <label>Leave this field empty<input type="text" name="hp" tabIndex={-1} autoComplete="off" /></label>
    </div>
  );
}

export function SubmitButton({ state, children }: { state: string; children: ReactNode }) {
  return (
    <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={state === "submitting"}>
      {state === "submitting" ? <><Loader2 size={18} className="animate-spin" aria-hidden /> Sending…</> : children}
    </button>
  );
}

export function FormError({ message }: { message: string }) {
  return message ? <p role="alert" className="rounded-md border border-danger/30 bg-danger/5 px-3 py-2 text-sm text-danger">{message}</p> : null;
}

/** Shown instead of a success message when the site runs without a production backend. */
export function DemoNotice({ what, children }: { what: string; children?: ReactNode }) {
  return (
    <div role="status" className="rounded-[var(--radius-card)] border border-yellow-deep bg-yellow/15 p-5">
      <p className="flex items-center gap-2 font-[family-name:var(--font-head)] text-xl font-bold text-navy"><Info size={20} aria-hidden /> Preview mode — nothing was submitted</p>
      <p className="mt-2 text-[0.95rem] text-ink">Your details passed validation, but this preview website is not connected to the organiser&rsquo;s systems, so {what}. Nothing you typed has been stored.</p>
      {children}
    </div>
  );
}
