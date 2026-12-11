"use client";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

export interface GalleryItem { src: string; alt: string; video?: string }

/** Image grid with an accessible lightbox (Esc, arrow keys, focus return) and a video viewer for supplied files. */
export function Gallery({ items }: { items: GalleryItem[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const opener = useRef<HTMLElement | null>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const close = useCallback(() => { setOpen(null); opener.current?.focus(); }, []);
  const step = useCallback((d: number) => setOpen((i) => (i === null ? i : (i + d + items.length) % items.length)), [items.length]);
  useEffect(() => {
    if (open === null) return;
    closeBtn.current?.focus();
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") close(); if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1); };
    window.addEventListener("keydown", onKey);
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [open, close, step]);
  const cur = open === null ? null : items[open];
  return (
    <>
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
        {items.map((it, i) => (
          <li key={it.src} className={i % 5 === 0 ? "col-span-2 row-span-2" : ""}>
            <button type="button" onClick={(e) => { opener.current = e.currentTarget; setOpen(i); }} aria-label={`Open image: ${it.alt}`}
              className="group relative block aspect-[4/3] h-full w-full overflow-hidden rounded-[var(--radius-card)] shadow-[var(--shadow-card)]">
              <Image src={it.src} alt={it.alt} fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover transition-transform duration-500 group-hover:scale-105" />
              <span className="absolute inset-0 bg-navy-deep/0 transition-colors group-hover:bg-navy-deep/20" />
            </button>
          </li>
        ))}
      </ul>
      {cur && open !== null && (
        <div role="dialog" aria-modal="true" aria-label="Image viewer" className="on-dark fixed inset-0 z-50 flex items-center justify-center bg-navy-deep/95 p-4" onClick={close}>
          <button ref={closeBtn} type="button" onClick={close} aria-label="Close viewer" className="absolute right-4 top-4 grid h-11 w-11 place-items-center rounded-full bg-white/15 text-white hover:bg-white/30"><X /></button>
          <button type="button" onClick={(e) => { e.stopPropagation(); step(-1); }} aria-label="Previous image" className="absolute left-3 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/15 text-white hover:bg-white/30"><ChevronLeft /></button>
          <button type="button" onClick={(e) => { e.stopPropagation(); step(1); }} aria-label="Next image" className="absolute right-3 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/15 text-white hover:bg-white/30"><ChevronRight /></button>
          <figure className="max-h-full w-full max-w-5xl" onClick={(e) => e.stopPropagation()}>
            {cur.video
              ? <video src={cur.video} poster={cur.src} controls playsInline className="max-h-[80vh] w-full rounded-md bg-black" />
              : <div className="relative aspect-[4/3] max-h-[80vh] w-full"><Image src={cur.src} alt={cur.alt} fill sizes="100vw" className="rounded-md object-contain" /></div>}
            <figcaption className="mt-3 text-center text-sm text-white/85">{cur.alt} <span className="text-white/60">({open + 1} / {items.length})</span></figcaption>
          </figure>
        </div>
      )}
    </>
  );
}
