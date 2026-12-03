"use client";
import * as React from "react";
import { Plus } from "lucide-react";
import { Section } from "@/components/ui/Section";
import { faqs } from "@/data/content";

export function FAQ() {
  const [open, setOpen] = React.useState<number | null>(0);
  return (
    <Section id="faq" tone="white" className="border-t border-line py-20 sm:py-28">
      <div className="grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-4"><p className="t-eyebrow mb-3">FAQs</p><h2 className="t-h2">{faqs.heading}</h2></div>
        <div className="lg:col-span-8">
          <ul className="divide-y divide-line border-y border-line" data-testid="faq">
            {faqs.items.map((f, i) => {
              const isOpen = open === i;
              return (
                <li key={f.q}>
                  <button type="button" aria-expanded={isOpen} aria-controls={`faq-${i}`} id={`faq-btn-${i}`} onClick={() => setOpen(isOpen ? null : i)} className="flex w-full items-center justify-between gap-4 py-4 text-left">
                    <span className="text-[16px] font-medium text-ink">{f.q}</span>
                    <Plus size={18} className={`shrink-0 text-ink-3 transition-transform duration-300 ${isOpen ? "rotate-45" : ""}`} />
                  </button>
                  <div id={`faq-${i}`} role="region" aria-labelledby={`faq-btn-${i}`} className="grid transition-[grid-template-rows] duration-300 ease-out" style={{ gridTemplateRows: isOpen ? "1fr" : "0fr" }}>
                    <div className="overflow-hidden"><p className="t-body pb-4 pr-8 text-ink-2">{f.a}</p></div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </Section>
  );
}
