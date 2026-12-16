"use client";

import Link from "next/link";
import { ArrowRight, ArrowUpRight, ChevronDown, Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Logo } from "./Logo";
import { NAV, PROGRAMS, siteHref } from "@/lib/site";
import { PT_APPLY_PATH, PT_PATH } from "@/lib/placement-track/config";
import { withAttribution } from "@/lib/placement-track/attribution";
import { EVENTS, track } from "@/lib/placement-track/analytics";

function ProgramLink({ p, onNavigate }: { p: (typeof PROGRAMS)[number]; onNavigate?: () => void }) {
  const internal = "internal" in p && p.internal;
  const cls =
    "group flex items-start justify-between gap-4 rounded-xl px-3 py-2.5 transition hover:bg-white/[0.06] focus-visible:bg-white/[0.06]";
  const body = (
    <>
      <span>
        <span className="block text-[15px] font-medium text-white">{p.title}</span>
        <span className={`mt-0.5 block text-xs ${internal ? "text-gold-300" : "text-white/55"}`}>{p.tag}</span>
      </span>
      <ArrowUpRight className="mt-1 h-4 w-4 shrink-0 text-white/30 transition group-hover:text-gold-300" aria-hidden />
    </>
  );
  return internal ? (
    <Link href={PT_PATH} className={cls} onClick={onNavigate} aria-current="page">
      {body}
    </Link>
  ) : (
    <a href={siteHref(p.path)} className={cls} onClick={onNavigate}>
      {body}
    </a>
  );
}

export function Header({ ctaLabel = "Apply now" }: { ctaLabel?: string }) {
  const [menu, setMenu] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [applyHref, setApplyHref] = useState(PT_APPLY_PATH);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setApplyHref(withAttribution(PT_APPLY_PATH));
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    const onDown = (e: MouseEvent) => menuRef.current && !menuRef.current.contains(e.target as Node) && setMenu(false);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenu(false);
        setMobile(false);
      }
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobile ? "hidden" : "";
  }, [mobile]);

  return (
    <header
      className={`on-dark sticky top-0 z-50 border-b transition-colors duration-300 ${
        scrolled ? "border-white/10 bg-ink-950/92 backdrop-blur-md" : "border-transparent bg-ink-950"
      }`}
    >
      <div className="container-x flex h-16 items-center justify-between gap-4 sm:h-[72px]">
        <a href={siteHref("/")} aria-label="Finsckool home" className="shrink-0 rounded-md">
          <Logo plate={false} />
        </a>

        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              aria-expanded={menu}
              aria-controls="programs-menu"
              onClick={() => setMenu((m) => !m)}
              className="inline-flex h-10 items-center gap-1.5 rounded-full px-4 text-sm font-medium text-white/80 transition hover:text-white"
            >
              All programs <ChevronDown className={`h-4 w-4 transition ${menu ? "rotate-180" : ""}`} aria-hidden />
            </button>
            {menu && (
              <div
                id="programs-menu"
                className="absolute left-0 top-12 w-[380px] animate-sheet rounded-2xl border border-white/10 bg-ink-900 p-2 shadow-[0_30px_60px_-20px_rgb(0_0_0/0.6)]"
              >
                <p className="px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-white/50">Our programs</p>
                {PROGRAMS.map((p) => (
                  <ProgramLink key={p.path} p={p} onNavigate={() => setMenu(false)} />
                ))}
              </div>
            )}
          </div>
          {NAV.map((n) => (
            <a key={n.path} href={siteHref(n.path)} className="inline-flex h-10 items-center rounded-full px-4 text-sm font-medium text-white/80 transition hover:text-white">
              {n.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href={applyHref}
            onClick={() => track(EVENTS.ctaClick, { location: "header" })}
            className="inline-flex h-10 items-center gap-1.5 rounded-full bg-gold-500 px-4 text-sm font-semibold text-ink-950 transition hover:bg-gold-400 sm:px-5"
          >
            {ctaLabel} <ArrowRight className="hidden h-4 w-4 sm:block" aria-hidden />
          </Link>
          <button
            type="button"
            onClick={() => setMobile(true)}
            aria-label="Open menu"
            aria-expanded={mobile}
            className="flex h-10 w-10 items-center justify-center rounded-full text-white/85 hover:bg-white/10 lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </div>

      {mobile && (
        <div className="fixed inset-0 z-[60] lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="absolute inset-0 animate-fade bg-ink-950/60" onClick={() => setMobile(false)} aria-hidden />
          <div className="absolute inset-y-0 right-0 flex w-[min(88vw,380px)] animate-sheet flex-col overflow-y-auto bg-ink-950 p-5">
            <div className="flex items-center justify-between">
              <Logo plate={false} size="sm" />
              <button type="button" onClick={() => setMobile(false)} aria-label="Close menu" autoFocus className="flex h-10 w-10 items-center justify-center rounded-full text-white/80 hover:bg-white/10">
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-8 px-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-white/50">Our programs</p>
            <div className="mt-2">
              {PROGRAMS.map((p) => (
                <ProgramLink key={p.path} p={p} onNavigate={() => setMobile(false)} />
              ))}
            </div>
            <div className="mt-4 border-t border-white/10 pt-4">
              {NAV.map((n) => (
                <a key={n.path} href={siteHref(n.path)} className="block rounded-xl px-3 py-3 text-[15px] font-medium text-white/85 hover:bg-white/[0.06]">
                  {n.label}
                </a>
              ))}
            </div>
            <Link
              href={applyHref}
              onClick={() => setMobile(false)}
              className="mt-auto inline-flex h-12 items-center justify-center gap-2 rounded-full bg-gold-500 font-semibold text-ink-950"
            >
              Start my free application <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
