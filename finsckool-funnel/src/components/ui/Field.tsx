"use client";

import { AlertCircle, Check, ChevronDown } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";

export const inputClass = (error?: string | null, extra = "") =>
  `w-full rounded-[var(--radius-field)] border bg-white px-4 py-3 text-[15px] text-ink-900 outline-none transition placeholder:text-ink-400 focus:border-gold-600 focus:ring-4 focus:ring-gold-500/15 ${
    error ? "border-danger-600/70 bg-danger-50/40" : "border-line hover:border-gold-600/50"
  } ${extra}`;

interface FieldProps {
  id: string;
  label: ReactNode;
  error?: string | null;
  help?: ReactNode;
  optional?: boolean;
  children: ReactNode;
  /** use fieldset/legend for groups of radios/checkboxes */
  group?: boolean;
  className?: string;
  labelClassName?: string;
}

export function Field({ id, label, error, help, optional, children, group, className = "", labelClassName = "" }: FieldProps) {
  const labelCls = `mb-2 flex items-baseline gap-2 text-sm font-semibold text-ink-900 ${labelClassName}`;
  const meta = (
    <>
      {help && !error && (
        <p id={`${id}-help`} className="mt-2 text-[13px] leading-snug text-ink-500">
          {help}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-2 flex items-center gap-1.5 text-[13px] font-medium text-danger-600">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden />
          {error}
        </p>
      )}
    </>
  );
  if (group)
    return (
      <fieldset id={`q-${id}`} className={`min-w-0 scroll-mt-32 ${className}`} aria-describedby={error ? `${id}-error` : help ? `${id}-help` : undefined}>
        <legend className={labelCls}>
          {label}
          {optional && <span className="text-xs font-normal text-ink-500">(optional)</span>}
        </legend>
        {children}
        {meta}
      </fieldset>
    );
  return (
    <div id={`q-${id}`} className={`min-w-0 scroll-mt-32 ${className}`}>
      <label htmlFor={id} className={labelCls}>
        {label}
        {optional && <span className="text-xs font-normal text-ink-500">(optional)</span>}
      </label>
      {children}
      {meta}
    </div>
  );
}

export const describedBy = (id: string, error?: string | null, help?: unknown) =>
  error ? `${id}-error` : help ? `${id}-help` : undefined;

export function Select({ error, className = "", children, ...rest }: { error?: string | null } & ComponentProps<"select">) {
  return (
    <div className="relative">
      <select className={inputClass(error, `appearance-none pr-11 ${className}`)} aria-invalid={!!error || undefined} {...rest}>
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-500" aria-hidden />
    </div>
  );
}

/** Radio / checkbox chips built on real inputs, so keyboard and screen readers work natively. */
export function ChoiceChips({
  name,
  options,
  value,
  multiple,
  onChange,
  error,
  size = "md",
  columns,
}: {
  name: string;
  options: readonly string[];
  value: string | string[] | undefined;
  multiple?: boolean;
  onChange: (v: string | string[]) => void;
  error?: string | null;
  size?: "md" | "lg";
  columns?: string;
}) {
  const selected = (o: string) => (multiple ? Array.isArray(value) && value.includes(o) : value === o);
  const toggle = (o: string) => {
    if (!multiple) return onChange(o);
    const cur = Array.isArray(value) ? value : [];
    // "None" / "Not sure yet" style exclusive options are left to the user, matching the live behaviour.
    onChange(cur.includes(o) ? cur.filter((x) => x !== o) : [...cur, o]);
  };
  return (
    <div className={columns ?? "flex flex-wrap gap-2"}>
      {options.map((o) => {
        const on = selected(o);
        return (
          <label
            key={o}
            className={`relative inline-flex cursor-pointer items-center gap-2 rounded-xl border text-left font-medium transition-[background-color,border-color,color,box-shadow] duration-150 has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-gold-500/30 ${
              size === "lg" ? "min-h-12 px-4 py-2.5 text-[15px]" : "min-h-11 px-3.5 py-2 text-sm"
            } ${
              on
                ? "border-ink-900 bg-ink-900 text-gold-300 shadow-[0_6px_16px_-8px_rgb(20_20_20/0.6)]"
                : error
                  ? "border-danger-600/50 bg-white text-ink-600 hover:border-ink-900/40"
                  : "border-line bg-white text-ink-600 hover:border-gold-600 hover:text-ink-900"
            }`}
          >
            <input
              type={multiple ? "checkbox" : "radio"}
              name={name}
              value={o}
              checked={on}
              onChange={() => toggle(o)}
              className="sr-only"
            />
            {multiple && (
              <span
                aria-hidden
                className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-[5px] border ${
                  on ? "border-gold-300 bg-gold-300 text-ink-900" : "border-ink-300 bg-white"
                }`}
              >
                {on && <Check className="h-3 w-3" strokeWidth={3} />}
              </span>
            )}
            {o}
          </label>
        );
      })}
    </div>
  );
}

export function Scale({ name, value, onChange, error }: { name: string; value?: string; onChange: (v: string) => void; error?: string | null }) {
  const labels = ["Beginner", "", "Comfortable", "", "Build from scratch"];
  return (
    <div>
      <div className="grid grid-cols-5 gap-2">
        {[1, 2, 3, 4, 5].map((n) => {
          const on = value === String(n);
          return (
            <label
              key={n}
              className={`flex h-14 cursor-pointer flex-col items-center justify-center rounded-xl border text-lg font-semibold tabular transition has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-gold-500/30 ${
                on ? "border-ink-900 bg-ink-900 text-gold-300" : error ? "border-danger-600/50 bg-white" : "border-line bg-white text-ink-600 hover:border-gold-600"
              }`}
            >
              <input type="radio" name={name} value={n} checked={on} onChange={() => onChange(String(n))} className="sr-only" />
              {n}
              <span className="sr-only">{labels[n - 1] || `level ${n}`}</span>
            </label>
          );
        })}
      </div>
      <div className="mt-1.5 flex justify-between text-[11px] font-medium uppercase tracking-wide text-ink-500" aria-hidden>
        <span>Beginner</span>
        <span>Build from scratch</span>
      </div>
    </div>
  );
}
