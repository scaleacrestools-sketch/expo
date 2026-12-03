"use client";

import { useEffect, useRef, useState } from "react";
import { CalendarCheck, Menu, MessageCircle, Phone, X } from "lucide-react";
import { Wordmark } from "@/components/common/Wordmark";
import { BAR, EXPERIENCE, INFORMATION, type NavItem } from "@/data/nav";
import { developer, project } from "@/data/project";
import { logos } from "@/lib/assets";
import type { SceneId } from "@/scene/types";

interface Props {
  /** Present on the cinematic page: scene items switch scene in place. */
  onScene?: (scene: SceneId) => void;
  /** Scenes that count as "current" for each bar item (cinematic page only). */
  scene?: SceneId;
  /** Current path on information pages. */
  path?: string;
  onBook?: () => void;
  menuOpen?: boolean;
  setMenuOpen?: (open: boolean) => void;
}

const GROUP: Record<string, SceneId[]> = {
  Tower: ["BUILDING_EXPLORER", "FLOOR_SELECTION", "FACADE", "FLOOR_FLY_IN"],
  Interiors: ["INTERIOR_TOUR"],
  "Floor Plans": ["FLOOR_PLATE", "UNIT_DETAILS"],
  Lifestyle: ["LIFESTYLE"],
};

function NavLink({ item, onScene, className, children, onDone, current }: { item: NavItem; onScene?: Props["onScene"]; className: string; children: React.ReactNode; onDone?: () => void; current?: "page" }) {
  if (onScene && item.scene) {
    const scene = item.scene;
    return (
      <a
        href={item.href}
        className={className}
        aria-current={current}
        onClick={(e) => {
          e.preventDefault();
          onScene(scene);
          history.replaceState(null, "", item.href);
          onDone?.();
        }}
      >
        {children}
      </a>
    );
  }
  return (
    <a href={item.href} className={className} onClick={onDone} aria-current={current}>
      {children}
    </a>
  );
}

/** Floating bar shared by the cinematic page and every information page. */
export function SiteHeader({ onScene, scene, path, onBook, menuOpen, setMenuOpen }: Props) {
  const [localOpen, setLocalOpen] = useState(false);
  const open = menuOpen ?? localOpen;
  const setOpen = setMenuOpen ?? setLocalOpen;
  const current = (item: NavItem) =>
    (scene && GROUP[item.label]?.includes(scene)) || (path && item.href === path) ? "page" : undefined;

  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-0 z-40 px-3 pt-[max(0.6rem,env(safe-area-inset-top))] sm:px-5 sm:pt-4">
        <nav aria-label="Primary" className="glass pointer-events-auto mx-auto flex h-14 max-w-[82rem] items-center justify-between gap-3 rounded-full pl-3 pr-1.5 sm:h-16 sm:pl-5 sm:pr-2">
          <NavLink item={EXPERIENCE[0]} onScene={onScene} className="flex min-h-11 min-w-0 items-center gap-2.5 text-white sm:gap-3">
            <img src={logos.light} alt="SID Realtech" className="h-8 w-auto shrink-0 sm:h-10" />
            <span aria-hidden className="h-6 w-px shrink-0 bg-cream/30" />
            <Wordmark className="truncate text-[0.95rem] sm:text-[1.15rem]" />
            <span className="sr-only">home</span>
          </NavLink>
          <div className="hidden items-center gap-6 xl:gap-8 lg:flex">
            {BAR.map((item) => (
              <NavLink key={item.label} item={item} onScene={onScene} className="nav-item" current={current(item)}>
                {item.label}
              </NavLink>
            ))}
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {onBook ? (
              <button type="button" onClick={onBook} className="btn-gold hidden min-h-11 sm:inline-flex"><CalendarCheck size={16} strokeWidth={1.5} /> Book a Visit</button>
            ) : (
              <a href="/contact#book" className="btn-gold hidden min-h-11 sm:inline-flex"><CalendarCheck size={16} strokeWidth={1.5} /> Book a Visit</a>
            )}
            <button type="button" onClick={() => setOpen(!open)} aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} aria-controls="site-menu" className="flex h-12 w-12 items-center justify-center rounded-full text-white hover:bg-cream/10">
              <Menu size={22} strokeWidth={1.5} />
            </button>
          </div>
        </nav>
      </header>
      <SiteMenu open={open} onClose={() => setOpen(false)} onScene={onScene} path={path} />
    </>
  );
}

function SiteMenu({ open, onClose, onScene, path }: { open: boolean; onClose: () => void; onScene?: Props["onScene"]; path?: string }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <div
      id="site-menu"
      role="dialog"
      aria-modal="true"
      aria-label="Menu"
      inert={!open}
      data-scrollable
      className={`fixed inset-0 z-50 overflow-y-auto overscroll-contain bg-[#0d0b09]/[.97] backdrop-blur-xl transition-opacity duration-500 ${open ? "opacity-100" : "pointer-events-none opacity-0"}`}
    >
      <div className="mx-auto flex min-h-full max-w-6xl flex-col px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-[max(1rem,env(safe-area-inset-top))] sm:px-10">
        <div className="flex h-16 items-center justify-between">
          <span className="flex items-center gap-3">
            <img src={logos.light} alt="SID Realtech" className="h-10 w-auto" />
            <span aria-hidden className="h-6 w-px bg-cream/30" />
            <Wordmark className="text-[1.05rem]" />
          </span>
          <button ref={closeRef} type="button" onClick={onClose} aria-label="Close menu" className="flex h-12 w-12 items-center justify-center rounded-full border border-cream/40 text-white">
            <X size={22} strokeWidth={1.5} />
          </button>
        </div>
        <div className="mt-6 grid gap-10 md:mt-10 md:grid-cols-2 md:gap-14">
          <nav aria-label="Experience">
            <p className="eyebrow">The experience</p>
            <ul className="mt-3 divide-y divide-cream/10 border-y border-cream/10">
              {EXPERIENCE.map((item, i) => (
                <li key={item.label}>
                  <NavLink item={item} onScene={onScene} onDone={onClose} className="group flex min-h-16 items-center gap-4 py-2 text-white">
                    <span className="w-6 text-sm text-gold-light tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                    <span className="flex-1 font-display text-[1.35rem] uppercase tracking-[0.04em] group-hover:text-gold-light sm:text-[1.6rem]">{item.label}</span>
                    <span className="hidden text-sm text-cream/70 sm:block">{item.note}</span>
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-label="Information">
            <p className="eyebrow">Information</p>
            <ul className="mt-3 grid grid-cols-1 divide-y divide-cream/10 border-y border-cream/10 sm:grid-cols-2 sm:divide-y-0 sm:gap-x-6 sm:border-0">
              {INFORMATION.map((item) => (
                <li key={item.label} className="sm:border-b sm:border-cream/10">
                  <a href={item.href} onClick={onClose} aria-current={path === item.href ? "page" : undefined} className="flex min-h-14 items-center text-base text-cream hover:text-gold-light aria-[current=page]:text-gold-light">
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
            <div className="mt-6 grid grid-cols-2 gap-2">
              <a href={developer.phoneHref} className="btn-gold"><Phone size={16} strokeWidth={1.5} /> Call</a>
              <a href={developer.whatsappHref} target="_blank" rel="noopener" className="btn-line"><MessageCircle size={16} strokeWidth={1.5} /> WhatsApp</a>
            </div>
          </nav>
        </div>
        <p className="note mt-auto pt-10">
          {developer.phoneDisplay} · {developer.office} · HRERA registration no. {project.rera.number}
        </p>
      </div>
    </div>
  );
}
