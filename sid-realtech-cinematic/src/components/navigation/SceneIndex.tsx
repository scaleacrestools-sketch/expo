"use client";

import { useEffect, useState } from "react";
import { scenes } from "@/data/scenes";
import { scrollToAnchor } from "@/lib/animations";

/** Minimal vertical progress rail (desktop only). */
export function SceneIndex() {
  const [active, setActive] = useState(scenes[0].id);

  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>("[data-scene]"));
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => e.isIntersecting && setActive(e.target.getAttribute("data-scene") ?? ""));
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <nav aria-label="Scenes" className="fixed top-1/2 right-6 z-40 hidden -translate-y-1/2 lg:block">
      <ol className="flex flex-col gap-3">
        {scenes.map((s, i) => (
          <li key={s.id}>
            <button
              type="button"
              onClick={() => scrollToAnchor(s.anchor)}
              aria-label={`Go to ${s.label}`}
              aria-current={active === s.id ? "step" : undefined}
              className="group flex items-center justify-end gap-3"
            >
              <span className="text-[0.6rem] tracking-[0.3em] text-cream/0 transition group-hover:text-cream/80">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span
                className={`block h-px transition-all duration-500 ${active === s.id ? "w-8 bg-gold" : "w-4 bg-cream/40"}`}
              />
            </button>
          </li>
        ))}
      </ol>
    </nav>
  );
}
