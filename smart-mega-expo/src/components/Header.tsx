"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CalendarDays, ChevronDown, MapPin, Menu, Phone, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { Logo } from "./Logo";
import { nav, site } from "@/data/site";
import { cities, eventPath, getEventsForCity, getFeaturedEvent } from "@/data/events";
import { track } from "@/lib/tracking";

function cityHref(slug: string) {
  const ev = getEventsForCity(slug)[0];
  return ev ? eventPath(ev) : `/events/${slug}`;
}

/** Thin gradient strip above the header; it scrolls away while the header stays. */
export function AnnouncementBar() {
  const ev = getFeaturedEvent();
  return (
    <div className="relative text-[0.75rem] text-white md:text-[0.8125rem]" style={{ background: "var(--grad-bar)" }}>
      <div className="container-site flex min-h-[30px] items-center justify-center gap-4 md:min-h-[34px] md:justify-between">
        <Link href={eventPath(ev)} className="flex items-center gap-2 whitespace-nowrap hover:text-gold-lt">
          <CalendarDays size={14} aria-hidden className="text-gold-lt max-[359px]:hidden" />
          <b className="font-[family-name:var(--font-head)] text-[0.85rem] tracking-[0.05em] md:text-[0.95rem]">{ev.dateLabel}</b>
          <i aria-hidden className="h-3 w-px bg-gold-lt/70" />
          <span>Holiday Inn, MG Road, Agra</span>
        </Link>
        <p className="hidden items-center gap-5 md:flex">
          <span className="flex items-center gap-1.5 opacity-90">Free entry for families</span>
          <a href={`tel:${site.contact.phoneE164}`} onClick={() => track("phone_clicked", { placement: "announcement_bar" })} className="flex items-center gap-1.5 opacity-90 hover:text-gold-lt hover:opacity-100">
            <Phone size={14} aria-hidden className="text-gold-lt" /> {site.contact.phoneDisplay}
          </a>
        </p>
      </div>
      <span aria-hidden className="gold-hair absolute inset-x-0 bottom-0 block" />
    </div>
  );
}

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const headRef = useRef<HTMLElement>(null);
  const ev = getFeaturedEvent();
  const registerHref = eventPath(ev, "register");
  const stallHref = eventPath(ev, "book-stall");

  useEffect(() => { setOpen(false); setMenu(null); }, [pathname]);
  useEffect(() => {
    // Same rule as the reference: compact once the header is pinned and the page has moved 40px.
    const onScroll = () => setScrolled((headRef.current?.getBoundingClientRect().top ?? 1) <= 0 && window.scrollY > 40);
    onScroll(); window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); setMenu(null); } };
    const onClick = (e: MouseEvent) => { if (navRef.current && !navRef.current.contains(e.target as Node)) setMenu(null); };
    window.addEventListener("keydown", onKey); window.addEventListener("click", onClick);
    return () => { document.body.style.overflow = ""; window.removeEventListener("keydown", onKey); window.removeEventListener("click", onClick); };
  }, [open]);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href.split("#")[0]));

  return (
    <header ref={headRef} className={`hx ${scrolled ? "is-scrolled" : ""}`}>
      <div className="container-site hx-in min-[1360px]:!max-w-[1560px]">
        <Link href="/" className="hx-logo"><Logo /><span className="sr-only"> home page</span></Link>

        <nav ref={navRef} aria-label="Main" className="mx-auto hidden min-[1360px]:block">
          <ul className="flex items-center">
            {nav.map((item) => {
              const kids = item.children === "cities"
                ? cities.length < 2 ? undefined : cities.map((c) => ({ label: c.name, href: cityHref(c.slug), note: c.statusLabel }))
                : item.children?.map((c) => ({ ...c, note: undefined as string | undefined }));
              const active = isActive(item.href);
              return (
                <li key={item.href} className="relative" onMouseEnter={() => kids && setMenu(item.href)} onMouseLeave={() => setMenu(null)}>
                  {kids ? (
                    <button type="button" className={`hx-link ${active ? "is-active" : ""}`} aria-expanded={menu === item.href} aria-haspopup="true" onClick={(e) => { e.stopPropagation(); setMenu(menu === item.href ? null : item.href); }}>
                      {item.label}<ChevronDown size={13} aria-hidden className={`transition-transform duration-200 ${menu === item.href ? "rotate-180" : ""}`} />
                    </button>
                  ) : (
                    <Link href={item.href} className={`hx-link ${active ? "is-active" : ""}`} aria-current={active ? "page" : undefined}>{item.label}</Link>
                  )}
                  <AnimatePresence>
                    {kids && menu === item.href && (
                      <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 4 }} transition={{ duration: 0.2, ease: "easeOut" }}
                        className={`absolute left-0 top-full z-50 pt-3 ${item.children === "cities" ? "w-[30rem] -translate-x-24" : "w-64"}`}>
                        <div className="overflow-hidden rounded-xl border border-[#ece2c4] bg-white shadow-[var(--shadow-lg)]">
                          <span aria-hidden className="gold-hair block" />
                          {item.children === "cities" && (
                            <div className="flex items-center justify-between gap-3 px-4 pb-1 pt-3">
                              <p className="eyebrow !text-[0.8rem]">Exhibition Cities</p>
                              <Link href="/events" className="text-[0.8125rem] font-bold text-plum hover:underline">View all &rarr;</Link>
                            </div>
                          )}
                          <ul className={`p-2 ${item.children === "cities" ? "grid grid-cols-2 gap-1" : ""}`}>
                            {kids.map((k, i) => (
                              <li key={k.label}>
                                <Link href={k.href} className="group flex items-center gap-2.5 rounded-lg px-3 py-2 font-[family-name:var(--font-head)] text-[1.05rem] font-semibold text-indigo transition-colors hover:bg-tint-2 hover:text-plum">
                                  {k.note && <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full ${i === 0 ? "bg-orange text-white" : "bg-tint-plum text-plum"}`}><MapPin size={15} aria-hidden /></span>}
                                  <span className="leading-tight">{k.label}{k.note && <span className="block font-[family-name:var(--font-body)] text-[0.72rem] font-semibold text-ink-2">{k.note}</span>}</span>
                                </Link>
                              </li>
                            ))}
                          </ul>
                          {item.children === "cities" && <p className="border-t border-line bg-tint-2 px-4 py-2 text-[0.72rem] text-ink-2">Agra is the confirmed first edition. Other cities are planned; dates and venues are announced only once confirmed.</p>}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-2 min-[1360px]:ml-0">
          <Link href={stallHref} className="btn btn-plum btn-sm hidden !px-4 !text-[0.95rem] md:inline-flex min-[1360px]:max-[1679px]:!hidden">Book a Stall</Link>
          <Link href={registerHref} className="btn btn-primary btn-sm !px-4 !text-[0.95rem] max-[599px]:!min-h-[40px] max-[599px]:!px-3 max-[599px]:!text-[0.9rem]"><span className="max-[419px]:hidden">Visitor Registration</span><span className="min-[420px]:hidden">Register</span></Link>
          <button type="button" className="hx-tog min-[1360px]:!hidden" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} aria-controls="mobile-menu" onClick={() => setOpen(!open)}>
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div id="mobile-menu" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }}
            className="absolute inset-x-0 top-full max-h-[calc(100dvh-110px)] overflow-y-auto border-t border-gold-lt bg-white shadow-[var(--shadow-lg)] min-[1360px]:hidden">
            <nav aria-label="Mobile" className="container-site py-3">
              <ul>
                {nav.map((item) => (
                  <li key={item.href} className="border-b border-[#efe6cf]">
                    <Link href={item.href} className={`block py-2.5 font-[family-name:var(--font-head)] text-[1.15rem] font-semibold uppercase tracking-[0.03em] ${isActive(item.href) ? "text-plum" : "text-indigo"}`}>{item.label}</Link>
                    {item.children === "cities" && cities.length > 1 && (
                      <ul className="grid grid-cols-2 gap-x-3 pb-2.5">
                        {cities.map((c) => (
                          <li key={c.slug}><Link href={cityHref(c.slug)} className="block py-1.5 text-sm font-semibold text-ink">{c.name} <span className="block text-xs font-medium text-ink-2">{c.statusLabel}</span></Link></li>
                        ))}
                      </ul>
                    )}
                  </li>
                ))}
              </ul>
              <div className="mt-4 grid gap-2.5 pb-2 sm:grid-cols-2">
                <Link href={registerHref} className="btn btn-primary btn-block">Visitor Registration</Link>
                <Link href={stallHref} className="btn btn-outline btn-block">Book Your School Stall</Link>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
