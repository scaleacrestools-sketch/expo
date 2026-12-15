import Link from "next/link";
import { site, telHref, mailHref } from "@/content/site";
import { services } from "@/content/services";
import { logo } from "@/lib/images";
import { ToTop } from "./client";

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="site-footer on-dark">
      <div className="container">
        <div className="footer-top">
          <div className="footer-brand">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={logo.white} width={logo.width} height={logo.height} alt={site.name} loading="lazy" />
            <p>An award-winning corporate event management company serving the event industry for over 22 years, with offices in Agra and New Delhi.</p>
            {site.social.length > 0 && (
              <ul className="btn-row" style={{ marginTop: 24 }}>
                {site.social.map((s) => <li key={s.href}><a href={s.href} target="_blank" rel="noopener me">{s.label}</a></li>)}
              </ul>
            )}
          </div>
          <div className="footer-col">
            <h2>Explore</h2>
            <ul>
              <li><Link href="/about-us">About us</Link></li>
              <li><Link href="/our-work">Our work</Link></li>
              <li><Link href="/events">Events</Link></li>
              <li><Link href="/gallery">Gallery</Link></li>
              <li><Link href="/insights">Insights</Link></li>
              <li><Link href="/contact-us">Contact</Link></li>
            </ul>
          </div>
          <div className="footer-col">
            <h2>Services</h2>
            <ul>
              {services.map((s) => <li key={s.slug}><Link href={`/services/${s.slug}`}>{s.title}</Link></li>)}
            </ul>
          </div>
          <div className="footer-col">
            <h2>Contact</h2>
            {site.offices.map((o) => (
              <address key={o.label}><strong>{o.label}, {o.city}</strong>{o.lines.map((l) => <span key={l} style={{ display: "block" }}>{l}</span>)}</address>
            ))}
            <ul style={{ marginTop: 18 }}>
              {site.phones.map((p, i) => <li key={p.e164}><a href={telHref(i)} data-track="phone">{p.display}</a></li>)}
              <li><a href={mailHref()} data-track="email">{site.email}</a></li>
            </ul>
          </div>
        </div>
        <div className="footer-word" aria-hidden="true" />
        <div className="footer-bottom">
          <p>© {year} {site.legalName}. All rights reserved.</p>
          <nav aria-label="Legal">
            <ul>
              <li><Link href="/privacy-policy">Privacy policy</Link></li>
              <li><a href="/sitemap.xml">Sitemap</a></li>
            </ul>
          </nav>
          <ToTop />
        </div>
      </div>
    </footer>
  );
}
