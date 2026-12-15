"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { nav, site, telHref, mailHref } from "@/content/site";
import { services } from "@/content/services";
import { logo } from "@/lib/images";
import { Arrow, Chevron } from "./icons";

export function Header() {
  const pathname = usePathname();
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);
  const [dropdown, setDropdown] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close menus on navigation.
  useEffect(() => { setOpen(false); setDropdown(false); }, [pathname]);

  useEffect(() => {
    document.body.classList.toggle("menu-open", open);
    if (!open) return;
    const first = menuRef.current?.querySelector<HTMLElement>("a, summary");
    first?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setOpen(false); toggleRef.current?.focus(); }
      if (e.key === "Tab" && menuRef.current) {
        // Keep focus inside the menu and its toggle while it is open.
        const items = [toggleRef.current, ...Array.from(menuRef.current.querySelectorAll<HTMLElement>("a, summary"))].filter(Boolean) as HTMLElement[];
        const i = items.indexOf(document.activeElement as HTMLElement);
        if (e.shiftKey && i <= 0) { e.preventDefault(); items[items.length - 1].focus(); }
        else if (!e.shiftKey && i === items.length - 1) { e.preventDefault(); items[0].focus(); }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    if (!dropdown) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setDropdown(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [dropdown]);

  const isCurrent = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <>
      <header className={`site-header${solid ? " is-solid" : ""}`}>
        <div className="container site-header__inner">
          <Link href="/" className="brand" aria-label={`${site.name}, home`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="logo-white" src={logo.white} width={logo.width} height={logo.height} alt="" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="logo-navy" src={logo.navy} width={logo.width} height={logo.height} alt="" />
          </Link>

          <nav className="nav" aria-label="Main">
            <ul>
              {nav.map((item) =>
                item.menu === "services" ? (
                  <li key={item.href} className="nav__item" onMouseLeave={() => setDropdown(false)}>
                    <button type="button" className="nav__trigger" aria-expanded={dropdown} aria-controls="services-menu" onClick={() => setDropdown((v) => !v)}>
                      {item.label} <Chevron />
                    </button>
                    <div id="services-menu" className="dropdown" data-open={dropdown}>
                      <ul>
                        {services.map((s) => (
                          <li key={s.slug}><Link href={`/services/${s.slug}`}>{s.title}</Link></li>
                        ))}
                        <li><Link className="dropdown__all" href="/services">All services <Arrow size={14} /></Link></li>
                      </ul>
                    </div>
                  </li>
                ) : (
                  <li key={item.href}><Link href={item.href} aria-current={isCurrent(item.href) ? "page" : undefined}>{item.label}</Link></li>
                ),
              )}
            </ul>
          </nav>

          <Link href="/contact-us" className="btn btn--primary btn--sm header-cta">Get in touch <Arrow size={16} /></Link>

          <button ref={toggleRef} type="button" className="menu-toggle" aria-expanded={open} aria-controls="mobile-menu" onClick={() => setOpen((v) => !v)}>
            {open ? "Close" : "Menu"} <span className="menu-toggle__bars" aria-hidden="true" />
          </button>
        </div>
      </header>

      <div id="mobile-menu" ref={menuRef} className="mobile-menu" data-open={open} aria-hidden={!open} inert={!open}>
        <nav aria-label="Mobile">
          <ul>
            <li><Link href="/">Home</Link></li>
            {nav.map((item) =>
              item.menu === "services" ? (
                <li key={item.href}>
                  <details>
                    <summary>{item.label} <Chevron /></summary>
                    <ul>
                      <li><Link href="/services">All services</Link></li>
                      {services.map((s) => <li key={s.slug}><Link href={`/services/${s.slug}`}>{s.title}</Link></li>)}
                    </ul>
                  </details>
                </li>
              ) : (
                <li key={item.href}><Link href={item.href} aria-current={isCurrent(item.href) ? "page" : undefined}>{item.label}</Link></li>
              ),
            )}
          </ul>
        </nav>
        <div className="mobile-menu__contact">
          <a href={telHref()} data-track="phone">{site.phones[0].display}</a>
          <a href={mailHref()} data-track="email">{site.email}</a>
          <Link href="/contact-us" className="btn btn--accent" style={{ marginTop: 20, justifySelf: "start" }}>Get in touch <Arrow /></Link>
        </div>
      </div>
    </>
  );
}
