"use client";

import Link from "next/link";
import { useState } from "react";
import type { Service } from "@/content/types";
import { Arrow } from "./icons";

type Item = Pick<Service, "slug" | "title" | "short" | "image">;

/** Numbered editorial list. On wide screens the image beside it follows the hovered or focused service. */
export function ServiceList({ items }: { items: Item[] }) {
  const [active, setActive] = useState(0);
  return (
    <div className="services">
      <ol className="service-list">
        {items.map((s, i) => (
          <li key={s.slug} className="service-row" data-active={i === active} onMouseEnter={() => setActive(i)}>
            <Link href={`/services/${s.slug}`} onFocus={() => setActive(i)}>
              <span className="service-row__num">{String(i + 1).padStart(2, "0")}</span>
              <span className="service-row__title">{s.title}<span className="service-row__short">{s.short}</span></span>
              <span className="service-row__arrow"><Arrow size={16} className="" /></span>
            </Link>
          </li>
        ))}
      </ol>
      <div className="services__preview" aria-hidden="true">
        {items.map((s, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={s.slug} src={s.image.src} srcSet={s.image.srcSet} sizes="40vw" alt="" loading="lazy" width={s.image.width} height={s.image.height} data-active={i === active} />
        ))}
        <p className="services__caption">{items[active].image.alt}</p>
      </div>
    </div>
  );
}
