"use client";

import Link from "next/link";
import { useState } from "react";
import type { Service } from "@/content/types";

type Item = Pick<Service, "slug" | "title" | "short" | "image">;

/**
 * Editorial service index. Desktop: large titles on the left, the image on the right crossfades to the
 * hovered or focused service. Mobile: each row expands to show its description and image.
 */
export function ServicesShowcase({ items }: { items: Item[] }) {
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState<number | null>(null);

  return (
    <div className="h-svc">
      <ol className="h-svc__list">
        {items.map((s, i) => {
          const isOpen = open === i;
          return (
            <li key={s.slug} className="h-svc__row" data-active={i === active} onMouseEnter={() => setActive(i)}>
              <div className="h-svc__head">
                <span className="h-svc__num" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                <Link className="h-svc__title" href={`/services/${s.slug}`} onFocus={() => setActive(i)}>{s.title}</Link>
                <button
                  type="button"
                  className="h-svc__toggle"
                  aria-expanded={isOpen}
                  aria-controls={`svc-${s.slug}`}
                  onClick={() => setOpen(isOpen ? null : i)}
                >
                  <span className="sr-only">{isOpen ? "Hide" : "Show"} details: {s.title}</span>
                  <span className="h-svc__plus" aria-hidden="true" />
                </button>
                <span className="h-svc__arrow" aria-hidden="true">
                  <svg width="22" height="22" viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.4" /></svg>
                </span>
              </div>
              <div id={`svc-${s.slug}`} className="h-svc__detail" hidden={!isOpen}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={s.image.src} srcSet={s.image.srcSet} sizes="100vw" width={s.image.width} height={s.image.height} alt={s.image.alt} loading="lazy" decoding="async" />
                {s.image.concept && <p className="concept-tag">Concept visual</p>}
                <p>{s.short}</p>
                <Link className="h-link" href={`/services/${s.slug}`}>Explore {s.title}</Link>
              </div>
            </li>
          );
        })}
      </ol>

      <div className="h-svc__stage" aria-hidden="true">
        <div className="h-svc__frame">
          {items.map((s, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={s.slug} src={s.image.src} srcSet={s.image.srcSet} sizes="(min-width: 1100px) 44vw, 1px" width={s.image.width} height={s.image.height} alt="" loading="lazy" decoding="async" data-active={i === active} />
          ))}
        </div>
        <div className="h-svc__meta">
          <span className="h-svc__count"><b>{String(active + 1).padStart(2, "0")}</b> / {String(items.length).padStart(2, "0")}</span>
          <p key={active}>{items[active].short}{items[active].image.concept && <span className="concept-tag h-svc__concept">Concept visual</span>}</p>
        </div>
      </div>
    </div>
  );
}
