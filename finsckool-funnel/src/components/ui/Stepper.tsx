import { Check } from "lucide-react";

/**
 * Admission stage tracker. Desktop: labelled horizontal rail. Mobile: compact "Step n of 4" with a
 * segmented bar — no horizontal scrolling (the live tracker needed a 560 px scroll area).
 */
export function Stepper({ steps, current, className = "" }: { steps: readonly string[]; current: number; className?: string }) {
  return (
    <nav aria-label="Admission progress" className={className}>
      <div className="sm:hidden">
        <p className="text-xs font-medium text-ink-500">
          Stage <span className="font-semibold text-ink-900">{Math.min(current + 1, steps.length)}</span> of {steps.length} ·{" "}
          <span className="font-semibold text-ink-900">{steps[Math.min(current, steps.length - 1)]}</span>
        </p>
        <div className="mt-2 grid gap-1" style={{ gridTemplateColumns: `repeat(${steps.length}, 1fr)` }} aria-hidden>
          {steps.map((s, i) => (
            <span key={s} className={`h-1 rounded-full ${i < current ? "bg-success-600" : i === current ? "bg-gold-500" : "bg-ink-900/10"}`} />
          ))}
        </div>
      </div>
      <ol className="hidden items-center gap-3 sm:flex">
        {steps.map((s, i) => {
          const done = i < current;
          const on = i === current;
          return (
            <li key={s} className="flex flex-1 items-center gap-2.5 last:flex-none" aria-current={on ? "step" : undefined}>
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold tabular transition ${
                  done ? "bg-success-600 text-white" : on ? "bg-ink-900 text-gold-300 ring-4 ring-gold-500/20" : "bg-cream-300 text-ink-500"
                }`}
              >
                {done ? <Check className="h-3.5 w-3.5" strokeWidth={3} aria-label="completed" /> : i + 1}
              </span>
              <span className={`whitespace-nowrap text-[13px] font-medium ${on ? "text-ink-900" : "text-ink-500"}`}>{s}</span>
              {i < steps.length - 1 && <span className={`h-px min-w-6 flex-1 ${done ? "bg-success-600" : "bg-line"}`} aria-hidden />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
