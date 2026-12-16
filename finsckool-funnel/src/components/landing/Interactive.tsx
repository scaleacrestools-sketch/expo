"use client";

import Link from "next/link";
import { ArrowRight, Minus, Plus } from "lucide-react";
import { createContext, useContext, useEffect, useId, useState, type ReactNode } from "react";
import { EnquiryModal } from "@/components/placement-track/EnquiryModal";
import { withAttribution } from "@/lib/placement-track/attribution";
import { EVENTS, track } from "@/lib/placement-track/analytics";
import { PT_APPLY_PATH } from "@/lib/placement-track/config";

/* ------------------------------ Enquiry modal context ------------------------------ */

export const COUNSELLING_TITLE = "Book Free Counselling - Career Advancement & Placement Track.";
export const CALLBACK_TITLE = "Request a Callback for IB & Equity Research Program.";

const EnquiryCtx = createContext<(formTitle: string) => void>(() => {});

export function EnquiryProvider({ children }: { children: ReactNode }) {
  const [formTitle, setFormTitle] = useState<string | null>(null);
  return (
    <EnquiryCtx.Provider value={setFormTitle}>
      {children}
      <EnquiryModal
        open={!!formTitle}
        onClose={() => setFormTitle(null)}
        formTitle={formTitle ?? ""}
        title={formTitle === CALLBACK_TITLE ? "Request a callback" : "Talk to a counsellor first"}
        description="Not ready to apply? Leave your details and a Finsckool counsellor will call you back — free, no obligation."
      />
    </EnquiryCtx.Provider>
  );
}

export function EnquiryButton({ formTitle, children, className, location }: { formTitle: string; children: ReactNode; className?: string; location: string }) {
  const open = useContext(EnquiryCtx);
  return (
    <button
      type="button"
      className={className}
      onClick={() => {
        track(EVENTS.ctaClick, { location, cta: "enquiry" });
        open(formTitle);
      }}
    >
      {children}
    </button>
  );
}

/* ------------------------------ Apply links (keep UTMs) ------------------------------ */

export function ApplyLink({ children, className, location }: { children: ReactNode; className?: string; location: string }) {
  const [href, setHref] = useState(PT_APPLY_PATH);
  useEffect(() => setHref(withAttribution(PT_APPLY_PATH)), []);
  return (
    <Link href={href} className={className} onClick={() => track(EVENTS.ctaClick, { location, cta: "apply" })}>
      {children}
    </Link>
  );
}

/* ------------------------------ Mobile sticky CTA ------------------------------ */

/**
 * Shows after the hero form leaves the viewport; hides near the final CTA / footer and while any
 * input is focused (so it never covers a field above the keyboard).
 */
export function StickyApplyBar() {
  const [show, setShow] = useState(false);
  const [typing, setTyping] = useState(false);
  useEffect(() => {
    const form = document.getElementById("signup");
    const end = document.getElementById("final-cta");
    let formOut = false;
    let endIn = false;
    const update = () => setShow(formOut && !endIn);
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.target === form) formOut = !e.isIntersecting && e.boundingClientRect.top < 0;
        if (e.target === end) endIn = e.isIntersecting;
      });
      update();
    });
    if (form) io.observe(form);
    if (end) io.observe(end);
    const onFocus = (e: FocusEvent) => setTyping(!!(e.target as HTMLElement)?.matches?.("input, textarea, select"));
    const onBlur = () => setTyping(false);
    document.addEventListener("focusin", onFocus);
    document.addEventListener("focusout", onBlur);
    return () => {
      io.disconnect();
      document.removeEventListener("focusin", onFocus);
      document.removeEventListener("focusout", onBlur);
    };
  }, []);
  const visible = show && !typing;
  return (
    <div
      aria-hidden={!visible}
      inert={!visible}
      data-testid="sticky-apply"
      data-visible={visible ? "true" : "false"}
      className={`fixed inset-x-0 bottom-0 z-40 border-t border-black/5 bg-cream-50/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 shadow-[0_-10px_30px_rgb(0_0_0/0.10)] backdrop-blur transition-transform duration-300 lg:hidden ${
        visible ? "translate-y-0" : "pointer-events-none translate-y-full"
      }`}
    >
      <div className="mx-auto flex max-w-lg items-center gap-3">
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-ink-900">Applying is free</p>
          <p className="truncate text-xs text-ink-500">Mentor review · no entrance test</p>
        </div>
        <button
          type="button"
          tabIndex={visible ? 0 : -1}
          onClick={() => {
            track(EVENTS.ctaClick, { location: "sticky_mobile" });
            const f = document.getElementById("signup");
            f?.scrollIntoView({ behavior: "smooth", block: "center" });
            window.setTimeout(() => (document.getElementById("signup-fullName") as HTMLInputElement | null)?.focus({ preventScroll: true }), 500);
          }}
          className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-full bg-ink-900 px-5 text-sm font-semibold text-gold-300"
        >
          Start application <ArrowRight className="h-4 w-4" aria-hidden />
        </button>
      </div>
    </div>
  );
}

/* ------------------------------ FAQ accordion ------------------------------ */

export function Accordion({ items, defaultOpen = 0 }: { items: { q: string; a: string }[]; defaultOpen?: number }) {
  const [open, setOpen] = useState<number | null>(defaultOpen);
  const base = useId();
  return (
    <div className="divide-y divide-line border-y border-line">
      {items.map((it, i) => {
        const on = open === i;
        return (
          <div key={it.q}>
            <h3>
              <button
                type="button"
                id={`${base}-b${i}`}
                aria-expanded={on}
                aria-controls={`${base}-p${i}`}
                onClick={() => setOpen(on ? null : i)}
                className="flex w-full items-center justify-between gap-6 py-5 text-left text-[17px] font-semibold text-ink-900 transition hover:text-gold-700"
              >
                {it.q}
                <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition ${on ? "border-ink-900 bg-ink-900 text-gold-300" : "border-line text-ink-600"}`} aria-hidden>
                  {on ? <Minus className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                </span>
              </button>
            </h3>
            <div
              id={`${base}-p${i}`}
              role="region"
              aria-labelledby={`${base}-b${i}`}
              inert={!on}
              className={`grid transition-[grid-template-rows] duration-300 ease-out ${on ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
            >
              <div className="overflow-hidden">
                <p className="max-w-2xl pb-6 pr-12 text-[15px] leading-relaxed text-ink-600">{it.a}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
