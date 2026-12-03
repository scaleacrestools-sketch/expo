"use client";
import * as React from "react";
import { ChevronDown, Menu, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { Logo } from "@/components/ui/Logo";
import { Button } from "@/components/ui/Button";
import { nav } from "@/data/content";
import { useModals } from "@/components/animations/Providers";

export function Navigation() {
  const { openDemo } = useModals();
  const [open, setOpen] = React.useState<string | null>(null);
  const [mobile, setMobile] = React.useState(false);
  const [scrolled, setScrolled] = React.useState(false);
  const closeTimer = React.useRef<number | null>(null);
  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(null); setMobile(false); } };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);
  React.useEffect(() => { document.body.style.overflow = mobile ? "hidden" : ""; return () => { document.body.style.overflow = ""; }; }, [mobile]);

  const enter = (k: string) => { if (closeTimer.current) window.clearTimeout(closeTimer.current); setOpen(k); };
  const leave = () => { closeTimer.current = window.setTimeout(() => setOpen(null), 120); };

  return (
    <>
    <header id="top" className={`sticky top-0 z-50 border-b bg-white/90 backdrop-blur-md transition-colors ${scrolled ? "border-line" : "border-transparent"}`} data-testid="nav">
      <div className="container-x flex h-16 items-center justify-between">
        <Logo />
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
          {nav.links.map((l) => (
            <div key={l.label} className="relative" onMouseEnter={() => l.items && enter(l.label)} onMouseLeave={() => l.items && leave()}>
              {l.items ? (
                <button
                  type="button"
                  className={`flex h-9 items-center gap-1 rounded-[8px] px-3 text-sm font-medium transition-colors ${open === l.label ? "bg-app text-ink" : "text-ink-2 hover:text-ink"}`}
                  aria-expanded={open === l.label}
                  aria-haspopup="menu"
                  onClick={() => setOpen(open === l.label ? null : l.label)}
                  data-testid={`nav-${l.label.replace(/\s+/g, "-").toLowerCase()}`}
                >
                  {l.label} <ChevronDown size={14} className={`transition-transform ${open === l.label ? "rotate-180" : ""}`} />
                </button>
              ) : (
                <a href={l.href} className="flex h-9 items-center rounded-[8px] px-3 text-sm font-medium text-ink-2 transition-colors hover:text-ink">{l.label}</a>
              )}
              <AnimatePresence>
                {l.items && open === l.label && (
                  <motion.div
                    role="menu"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute left-0 top-full mt-2 w-[300px] rounded-[12px] border border-line bg-white p-1.5 shadow-float"
                  >
                    {l.items.map((it) => (
                      <a key={it.label} href={it.href} role="menuitem" onClick={() => setOpen(null)} className="block rounded-[8px] px-3 py-2 hover:bg-app">
                        <span className="block text-sm font-medium text-ink">{it.label}</span>
                        <span className="block text-[12px] text-ink-3">{it.desc}</span>
                      </a>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </nav>
        <div className="hidden items-center gap-2 lg:flex">
          <a href="#" className="h-9 rounded-[8px] px-3 text-sm font-medium leading-9 text-ink-2 hover:text-ink">Sign In</a>
          <Button size="sm" onClick={openDemo} data-testid="nav-demo">Book a Demo</Button>
        </div>
        <button type="button" className="rounded-md p-2 lg:hidden" aria-label={mobile ? "Close menu" : "Open menu"} aria-expanded={mobile} onClick={() => setMobile((m) => !m)} data-testid="nav-mobile-toggle">
          {mobile ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>
    </header>
      {/* Rendered outside the header: backdrop-filter would otherwise become the containing block for this fixed panel. */}
      <AnimatePresence>
        {mobile && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-x-0 bottom-0 top-16 z-40 overflow-y-auto bg-white lg:hidden"
            data-testid="nav-mobile-menu"
          >
            <nav className="container-x py-4" aria-label="Mobile">
              {nav.links.map((l) => (
                <div key={l.label} className="border-b border-line py-3">
                  <a href={l.href} onClick={() => setMobile(false)} className="block text-[17px] font-medium text-ink">{l.label}</a>
                  {l.items && (
                    <div className="mt-2 grid grid-cols-1 gap-1">
                      {l.items.map((it) => (
                        <a key={it.label} href={it.href} onClick={() => setMobile(false)} className="rounded-md py-1.5 text-[15px] text-ink-2">{it.label}</a>
                      ))}
                    </div>
                  )}
                </div>
              ))}
              <div className="mt-5 flex flex-col gap-2">
                <Button size="lg" onClick={() => { setMobile(false); openDemo(); }}>Book a Demo</Button>
                <Button size="lg" variant="secondary" href="#">Sign In</Button>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
