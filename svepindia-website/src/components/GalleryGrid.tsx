"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { GalleryItem } from "@/content/types";
import { Arrow, Close } from "./icons";

/** `editorial` is the composed home-page arrangement: captions under each photograph, set placements, no filters. */
export function GalleryGrid({ items, categories, filterable = false, variant = "mosaic" }: { items: GalleryItem[]; categories?: string[]; filterable?: boolean; variant?: "mosaic" | "editorial" }) {
  const [filter, setFilter] = useState("All");
  const [index, setIndex] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement | null>(null);
  const shown = filter === "All" ? items : items.filter((g) => g.category === filter);

  const open = (i: number, btn: HTMLButtonElement) => { opener.current = btn; setIndex(i); };
  const close = useCallback(() => { dialog.current?.close(); }, []);
  const step = useCallback((d: number) => setIndex((i) => (i === null ? i : (i + d + shown.length) % shown.length)), [shown.length]);

  useEffect(() => {
    if (index !== null && dialog.current && !dialog.current.open) dialog.current.showModal();
  }, [index]);

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    const onClose = () => { setIndex(null); opener.current?.focus(); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1); };
    d.addEventListener("close", onClose);
    d.addEventListener("keydown", onKey);
    return () => { d.removeEventListener("close", onClose); d.removeEventListener("keydown", onKey); };
  }, [step]);

  const current = index !== null ? shown[index] : null;

  return (
    <>
      {filterable && categories && (
        <div className="filters" role="group" aria-label="Filter photographs">
          {categories.map((c) => (
            <button key={c} type="button" className="filter" aria-pressed={filter === c} onClick={() => setFilter(c)}>{c}</button>
          ))}
        </div>
      )}
      {variant === "editorial" ? (
        <ul className="h-gal">
          {shown.map((g, i) => (
            <li key={g.image.key + i} className={`h-gal__item h-gal__item--${i + 1}`} data-reveal="image-soft">
              <button type="button" className="h-gal__btn" onClick={(e) => open(i, e.currentTarget)}>
                <span className="sr-only">Open photograph: </span>
                <span className="h-gal__media">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={g.image.src} srcSet={g.image.srcSet} sizes={i === 0 || i === 3 || i === 5 ? "(min-width: 760px) 58vw, 100vw" : "(min-width: 760px) 40vw, 100vw"} width={g.image.width} height={g.image.height} alt={g.image.alt} loading="lazy" decoding="async" />
                </span>
                <span className="h-gal__cap"><span>{g.category}</span>{g.caption}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : (
      <ul className="mosaic" aria-live="polite">
          {shown.map((g, i) => (
            <li key={g.image.key + i} className={`mosaic__item${g.size === "wide" ? " mosaic__item--wide" : ""}${g.size === "tall" ? " mosaic__item--tall" : ""}`}>
              <button type="button" className="mosaic__btn" onClick={(e) => open(i, e.currentTarget)}>
                <span className="sr-only">Open photograph: </span>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={g.image.src} srcSet={g.image.srcSet} sizes={g.size === "wide" ? "(min-width: 760px) 50vw, 100vw" : "(min-width: 760px) 25vw, 50vw"} width={g.image.width} height={g.image.height} alt={g.image.alt} loading="lazy" decoding="async" />
                <span className="mosaic__cap">{g.caption} · {g.category}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      <dialog ref={dialog} className="lightbox" aria-label="Photograph viewer">
        {current && (
          <div className="lightbox__stage">
            <button type="button" className="lightbox__btn lightbox__close" onClick={close} aria-label="Close"><Close /></button>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={current.image.src} srcSet={current.image.srcSet} sizes="100vw" alt={current.image.alt} />
            <div className="lightbox__bar">
              <p><strong>{current.caption}</strong> <span style={{ opacity: .7 }}>· {current.category} · {(index ?? 0) + 1} / {shown.length}</span></p>
              <div className="btn-row">
                <button type="button" className="lightbox__btn" onClick={() => step(-1)} aria-label="Previous photograph"><span style={{ transform: "rotate(180deg)", display: "grid" }}><Arrow className="" /></span></button>
                <button type="button" className="lightbox__btn" onClick={() => step(1)} aria-label="Next photograph"><Arrow className="" /></button>
              </div>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
