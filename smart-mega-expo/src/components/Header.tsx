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

export function AnnouncementBar() {
  const ev = getFeaturedEvent();
  return (
    <div className="on-dark text-white" style={{ background: "var(--grad-bar)" }}>
      <div className="container-site flex min-h-[34px] flex-wrap items-center justify-between gap-x-6 gap-y-1 py-1.5 text-[0.8125rem]">
        <Link href={eventPath(ev)} className="flex flex-wrap items-center gap-x-2 hover:underline">
          <CalendarDays size={14} aria-hidden className="text-yellow" />
          <span className="font-semibold">Upcoming Exhibition: {ev.dateLabel}</span>
          <span aria-hidden className="opacity-50">|</span>
          <span>Holiday Inn, Agra</span>
        </Link>
        <a href={`tel:${site.contact.phoneE164}`} onClick={() => track("phone_clicked", { placement: "announcement_bar" })} className="hidden items-center gap-1.5 hover:underline sm:flex">
          <Phone size={13} aria-hidden /> {site.contact.phoneDisplay}
        </a>
      </div>
    </div>
  );
}

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState<string | null>(null);
  const navRef = useRef<HTMLElement>(null);
  const ev = getFeaturedEvent();
  const registerHref = eventPath(ev, "register");
  const stallHref = eventPath(ev, "book-stall");

  useEffect(() => { setOpen(false); setMenu(null); }, [pathname]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); setMenu(null); } };
    const onClick = (e: MouseEvent) => { if (navRef.current && !navRef.current.contains(e.target as Node)) setMenu(null); };
    window.addEventListener("keydown", onKey); window.addEventListener("click", onClick);
    return () => { document.body.style.overflow = ""; window.removeEventListener("keydown", onKey); window.removeEventListener("click", onClick); };
  }, [open]);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href.split("#")[0]));

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/90">
      <div className="container-site flex h-[var(--header-h)] items-center justify-between gap-4 xl:!max-w-[1360px]">
        <Link href="/" className="shrink-0" aria-label="Smart Mega School Admission Expo, home"><Logo /></Link>

        <nav ref={navRef} aria-label="Main" className="hidden xl:block">
          <ul className="flex items-center gap-0.5 min-[1440px]:gap-1">
            {nav.filter((n) => n.href !== "/").map((item) => {
              const kids = item.children === "cities"
                ? cities.map((c) => ({ label: c.name, href: cityHref(c.slug), note: c.statusLabel }))
                : item.children?.map((c) => ({ ...c, note: undefined as string | undefined }));
              const active = isActive(item.href);
              const base = `relative flex items-center gap-1 whitespace-nowrap px-1.5 py-2 font-[family-name:var(--font-head)] text-[0.88rem] font-semibold uppercase tracking-[0.06em] min-[1440px]:px-2 min-[1440px]:text-[0.92rem] transition-colors hover:text-royal ${active ? "text-royal" : "text-navy"}`;
              return (
                <li key={item.href} className="relative" onMouseEnter={() => kids && setMenu(item.href)} onMouseLeave={() => setMenu(null)}>
                  {kids ? (
                    <button type="button" className={base} aria-expanded={menu === item.href} aria-haspopup="true" onClick={(e) => { e.stopPropagation(); setMenu(menu === item.href ? null : item.href); }}>
                      {item.label}<ChevronDown size={14} aria-hidden className={`transition-transform ${menu === item.href ? "rotate-180" : ""}`} />
                      {active && <span className="absolute inset-x-1.5 -bottom-0.5 h-0.5 bg-yellow" />}
                    </button>
                  ) : (
                    <Link href={item.href} className={base} aria-current={active ? "page" : undefined}>
                      {item.label}{active && <span className="absolute inset-x-1.5 -bottom-0.5 h-0.5 bg-yellow" />}
                    </Link>
                  )}
                  <AnimatePresence>
                    {kids && menu === item.href && (
                      <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 4 }} transition={{ duration: 0.16 }}
                        className={`absolute left-0 top-full z-50 pt-2 ${item.children === "cities" ? "w-[26rem]" : "w-64"}`}>
                        <div className="card overflow-hidden border-t-2 border-t-yellow p-2 shadow-[var(--shadow-lg)]">
                          <ul className={item.children === "cities" ? "grid grid-cols-2 gap-1" : ""}>
                            {item.children === "cities" && (
                              <li className="col-span-2"><Link href="/events" className="block rounded px-3 py-2 text-sm font-semibold text-royal hover:bg-tint">All exhibitions &rarr;</Link></li>
                            )}
                            {kids.map((k) => (
                              <li key={k.label}>
                                <Link href={k.href} className="flex items-start gap-2 rounded px-3 py-2 text-[0.92rem] font-semibold text-navy hover:bg-tint">
                                  {k.note && <MapPin size={15} className="mt-0.5 shrink-0 text-magenta" aria-hidden />}
                                  <span>{k.label}{k.note && <span className="block text-xs font-medium text-ink-2">{k.note}</span>}</span>
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <Link href={stallHref} className="btn btn-outline btn-sm hidden whitespace-nowrap md:inline-flex xl:hidden min-[1440px]:inline-flex">Book a Stall</Link>
          <Link href={registerHref} className="btn btn-primary btn-sm hidden whitespace-nowrap sm:inline-flex">Register for Free</Link>
          <button type="button" className="grid h-11 w-11 place-items-center rounded-md border border-yellow-deep text-navy xl:hidden" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} aria-controls="mobile-menu" onClick={() => setOpen(!open)}>
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div id="mobile-menu" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }}
            className="absolute inset-x-0 top-full max-h-[calc(100dvh-var(--header-h)-34px)] overflow-y-auto border-t border-line bg-white shadow-[var(--shadow-lg)] xl:hidden">
            <nav aria-label="Mobile" className="container-site py-4">
              <ul className="divide-y divide-line">
                {nav.map((item) => (
                  <li key={item.href} className="py-1">
                    <Link href={item.href} className="block py-2.5 font-[family-name:var(--font-head)] text-lg font-semibold text-navy">{item.label}</Link>
                    {item.children === "cities" && (
                      <ul className="grid grid-cols-2 gap-x-3 pb-2">
                        {cities.map((c) => (
                          <li key={c.slug}><Link href={cityHref(c.slug)} className="block py-1.5 text-sm text-ink">{c.name} <span className="text-xs text-ink-2">· {c.statusLabel}</span></Link></li>
                        ))}
                      </ul>
                    )}
                  </li>
                ))}
              </ul>
              <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                <Link href={registerHref} className="btn btn-primary btn-block">Register for Free</Link>
                <Link href={stallHref} className="btn btn-outline btn-block">Book a Stall</Link>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
