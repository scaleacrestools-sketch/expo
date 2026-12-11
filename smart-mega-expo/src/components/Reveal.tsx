"use client";
import { useEffect, useRef, type ReactNode } from "react";

/**
 * Scroll reveal as measured on the reference: fade + 14px rise over 0.55s, triggered once
 * when the element crosses 6% above the bottom of the viewport, with no stagger.
 * Content renders visible in HTML; the animation is opted into on the client only for
 * elements still below the fold, so nothing is ever left hidden without JS.
 */
export function Reveal({ children, className = "", as: Tag = "div" }: { children: ReactNode; className?: string; delay?: number; as?: "div" | "li" | "section" | "figure" }) {
  const ref = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight * 0.94) return;
    el.classList.add("reveal-ready");
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) { el.classList.add("is-in"); io.disconnect(); }
    }, { rootMargin: "0px 0px -6% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return <Tag ref={ref as any} className={className}>{children}</Tag>;
}
