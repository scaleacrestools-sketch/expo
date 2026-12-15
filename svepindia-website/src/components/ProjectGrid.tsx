"use client";

import Link from "next/link";
import { useState } from "react";
import type { Project } from "@/content/types";

export function ProjectGrid({ projects, categories }: { projects: Project[]; categories: string[] }) {
  const [filter, setFilter] = useState("All");
  const shown = filter === "All" ? projects : projects.filter((p) => p.category === filter);
  return (
    <>
      <div className="filters" role="group" aria-label="Filter projects by category">
        {["All", ...categories].map((c) => <button key={c} type="button" className="filter" aria-pressed={filter === c} onClick={() => setFilter(c)}>{c}</button>)}
      </div>
      <p className="sr-only" aria-live="polite">{shown.length} projects shown</p>
      <div className="project-grid">
        {shown.map((p, i) => (
          <article key={p.slug} className="card">
            <Link href={`/our-work/${p.slug}`} className="card__media" tabIndex={-1} aria-hidden="true">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.hero.src} srcSet={p.hero.srcSet} sizes={i % 3 === 0 ? "100vw" : "(min-width: 900px) 58vw, 100vw"} width={p.hero.width} height={p.hero.height} alt="" loading={i === 0 ? "eager" : "lazy"} />
            </Link>
            <p className="card__meta">{String(projects.indexOf(p) + 1).padStart(2, "0")} · {p.category}</p>
            <h3><Link href={`/our-work/${p.slug}`}>{p.title}</Link></h3>
            <p>{p.overview[0]}</p>
          </article>
        ))}
      </div>
    </>
  );
}
