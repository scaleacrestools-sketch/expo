"use client";

import { useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import { logos } from "@/lib/assets";
import { scrollToAnchor } from "@/lib/animations";
import { navItems } from "./navItems";
import { useEnquiry } from "@/components/enquiry/EnquiryContext";

export function SiteNav() {
  const { open: onScheduleVisit } = useEnquiry();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    document.documentElement.style.overflow = "hidden";
    menuRef.current?.querySelector<HTMLElement>("a,button")?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = "";
      window.removeEventListener("keydown", onKey);
      toggleRef.current?.focus();
    };
  }, [open]);

  const go = (anchor: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    setOpen(false);
    requestAnimationFrame(() => scrollToAnchor(anchor));
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-500 ${
        scrolled && !open ? "bg-gradient-to-b from-ink/75 to-transparent" : ""
      }`}
    >
      <nav aria-label="Primary" className="mx-auto flex h-20 items-center justify-between px-5 sm:px-10 lg:px-20">
        <a href="#top" onClick={go("top")} className="relative z-10 block shrink-0" aria-label="SID Realtech — back to start">
          {/* Official light lockup of the SID Realtech logo, unmodified. */}
          <img src={logos.light} alt="SID Realtech" width={120} height={67} className="h-11 w-auto sm:h-12" />
        </a>

        <ul className="hidden items-center gap-8 xl:flex">
          {navItems.map((item) => (
            <li key={item.anchor}>
              <a href={`#${item.anchor}`} onClick={go(item.anchor)} className="nav-link">
                {item.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="relative z-10 flex items-center gap-3">
          <button type="button" onClick={onScheduleVisit} className="btn-outline hidden sm:inline-flex">
            Schedule Visit
          </button>
          <button
            ref={toggleRef}
            type="button"
            className="flex h-11 w-11 items-center justify-center text-cream xl:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X size={26} strokeWidth={1.25} /> : <Menu size={26} strokeWidth={1.25} />}
          </button>
        </div>
      </nav>

      <div
        id="mobile-menu"
        ref={menuRef}
        hidden={!open}
        className="fixed inset-0 bg-ink/97 px-5 pt-28 pb-10 sm:px-10 xl:hidden"
      >
        <ul className="flex flex-col gap-1">
          {navItems.map((item, i) => (
            <li key={item.anchor} className="border-b border-cream/10">
              <a
                href={`#${item.anchor}`}
                onClick={go(item.anchor)}
                className="flex items-baseline gap-4 py-4 font-display text-3xl text-cream"
              >
                <span className="font-sans text-xs tracking-[0.3em] text-gold">0{i + 1}</span>
                {item.label}
              </a>
            </li>
          ))}
        </ul>
        <button
          type="button"
          onClick={() => {
            setOpen(false);
            onScheduleVisit();
          }}
          className="btn-solid mt-10 w-full justify-center"
        >
          Schedule Visit
        </button>
      </div>
    </header>
  );
}
