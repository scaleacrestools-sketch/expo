"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

export interface GalleryItem { src: string; thumb: string; title: string; source: string; cat: string }

/** Filterable grid with a keyboard- and swipe-friendly lightbox. */
export function GalleryGrid({ items }: { items: GalleryItem[] }) {
  const cats = ["All", ...new Set(items.map((i) => i.cat))];
  const [cat, setCat] = useState("All");
  const [open, setOpen] = useState<number | null>(null);
  const list = items.filter((i) => cat === "All" || i.cat === cat);
  const closeRef = useRef<HTMLButtonElement>(null);
  const x0 = useRef(0);
  const step = (d: number) => setOpen((o) => (o === null ? o : (o + d + list.length) % list.length));

  useEffect(() => {
    if (open === null) return;
    closeRef.current?.focus();
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  });

  const cur = open === null ? null : list[open];
  return (
    <>
      <div role="tablist" aria-label="Filter gallery" className="flex flex-wrap gap-2">
        {cats.map((c) => (
          <button key={c} role="tab" aria-selected={c === cat} type="button" onClick={() => setCat(c)} className={`chip ${c === cat ? "chip-on" : ""}`}>{c}</button>
        ))}
      </div>
      <ul className="mt-6 grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 lg:grid-cols-3">
        {list.map((it, i) => (
          <li key={it.src}>
            <button type="button" onClick={() => setOpen(i)} className="card group block w-full overflow-hidden text-left">
              <img src={it.thumb} alt={`${it.title}, artist's impression`} loading="lazy" className="aspect-[16/10] w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
              <span className="block p-4">
                <span className="block text-base font-medium text-white">{it.title}</span>
                <span className="note block">{it.source}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      {cur && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={cur.title}
          className="fixed inset-0 z-[70] flex flex-col bg-ink/[.97]"
          onTouchStart={(e) => (x0.current = e.touches[0].clientX)}
          onTouchEnd={(e) => {
            const dx = e.changedTouches[0].clientX - x0.current;
            if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
          }}
        >
          <div className="flex items-center justify-between gap-3 px-4 pt-[max(0.75rem,env(safe-area-inset-top))]">
            <p className="text-sm text-cream/85 tabular-nums">{(open ?? 0) + 1} / {list.length}</p>
            <button ref={closeRef} type="button" onClick={() => setOpen(null)} aria-label="Close" className="round-btn"><X size={22} strokeWidth={1.5} /></button>
          </div>
          <div className="relative flex min-h-0 flex-1 items-center justify-center px-2 py-3">
            <img src={cur.src} alt={`${cur.title}, artist's impression`} className="max-h-full max-w-full object-contain" />
            <button type="button" onClick={() => step(-1)} aria-label="Previous image" className="round-btn absolute left-3 top-1/2 -translate-y-1/2 bg-ink/70"><ChevronLeft size={22} /></button>
            <button type="button" onClick={() => step(1)} aria-label="Next image" className="round-btn absolute right-3 top-1/2 -translate-y-1/2 bg-ink/70"><ChevronRight size={22} /></button>
          </div>
          <div className="px-5 pb-[max(1rem,env(safe-area-inset-bottom))] text-center">
            <p className="text-base font-medium text-white">{cur.title}</p>
            <p className="note">{cur.source} · Artist&apos;s impression</p>
          </div>
        </div>
      )}
    </>
  );
}
