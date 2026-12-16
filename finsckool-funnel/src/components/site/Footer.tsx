import Image from "next/image";
import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { Logo } from "./Logo";
import { CONTACT, SOCIAL } from "@/lib/placement-track/config";
import { FOOTER_LINKS, LEGAL_LINKS, siteHref } from "@/lib/site";

const icons: Record<string, React.ReactNode> = {
  Facebook: <path d="M14 8h3V4h-3a4 4 0 0 0-4 4v2H8v4h2v8h4v-8h3l1-4h-4V8.5a.5.5 0 0 1 .5-.5Z" />,
  X: <path d="M4 4l7.2 9.6L4.4 20H6l6-5.6 4.4 5.6H20l-7.5-10L19 4h-1.6l-5.7 5.3L7.6 4H4Z" />,
  Instagram: (
    <>
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="12" cy="12" r="3.8" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="17.2" cy="6.8" r="1.1" />
    </>
  ),
  LinkedIn: <path d="M6.5 8.5h-3V20h3V8.5ZM5 3.5a1.8 1.8 0 1 0 0 3.6 1.8 1.8 0 0 0 0-3.6ZM20.5 13.4c0-3-1.6-5.1-4.4-5.1-1.4 0-2.4.7-2.9 1.5V8.5h-3V20h3v-6c0-1.5.6-2.7 2.1-2.7s1.9 1.2 1.9 2.8V20h3.3v-6.6Z" />,
};

export function Footer() {
  return (
    <footer className="on-dark relative overflow-hidden bg-ink-950 text-white/70">
      <div className="container-x relative grid gap-12 py-16 md:grid-cols-12 md:gap-8 md:py-20">
        <div className="md:col-span-4">
          <Logo plate={false} />
          <p className="mt-5 max-w-sm text-sm leading-relaxed">
            Finsckool is your gateway to a successful finance career. Connect with us for expert training, internships, and placement opportunities.
          </p>
          <ul className="mt-6 flex gap-2" aria-label="Finsckool on social media">
            {SOCIAL.map((s) => (
              <li key={s.label}>
                <a
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Finsckool on ${s.label}`}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-white/12 text-white/70 transition hover:border-gold-300/60 hover:text-gold-300"
                >
                  <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="currentColor" aria-hidden>
                    {icons[s.label]}
                  </svg>
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="md:col-span-2">
          <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-white">Quick links</h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            {FOOTER_LINKS.map((l) => (
              <li key={l.label}>
                {"internal" in l && l.internal ? (
                  <Link href={l.path} className="transition hover:text-gold-300">
                    {l.label}
                  </Link>
                ) : (
                  <a href={siteHref(l.path)} className="transition hover:text-gold-300">
                    {l.label}
                  </a>
                )}
              </li>
            ))}
          </ul>
        </div>

        <div className="md:col-span-3">
          <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-white">Our partners</h2>
          <div className="mt-4 flex flex-wrap gap-3">
            {[
              { src: "/assets/image/investlio-ai.png", alt: "Investilo AI" },
              { src: "/assets/image/finbiznet-logo.webp", alt: "Finbiznet" },
            ].map((p) => (
              <span key={p.alt} className="flex h-14 w-32 items-center justify-center rounded-xl bg-white px-3">
                <Image src={p.src} alt={p.alt} width={120} height={40} className="max-h-9 w-auto object-contain" />
              </span>
            ))}
          </div>
        </div>

        <div className="md:col-span-3">
          <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-white">Contact</h2>
          <ul className="mt-4 space-y-3 text-sm">
            <li>
              <a href={CONTACT.phoneHref} className="inline-flex items-center gap-2.5 transition hover:text-gold-300">
                <Phone className="h-4 w-4 text-gold-300" aria-hidden /> {CONTACT.phoneDisplay}
              </a>
            </li>
            <li>
              <a href={`mailto:${CONTACT.email}`} className="inline-flex items-center gap-2.5 transition hover:text-gold-300">
                <Mail className="h-4 w-4 text-gold-300" aria-hidden /> {CONTACT.email}
              </a>
            </li>
            <li className="flex gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-300" aria-hidden />
              <address className="not-italic leading-relaxed">
                {CONTACT.address[0]}
                <br />
                {CONTACT.address[1]}
              </address>
            </li>
            <li className="text-xs text-white/50">GST No: {CONTACT.gst}</li>
          </ul>
        </div>
      </div>

      <div className="relative border-t border-white/10">
        <div className="container-x flex flex-col gap-4 py-6 text-xs text-white/50 md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} {CONTACT.company}. All rights reserved.</p>
          <ul className="flex flex-wrap gap-x-5 gap-y-2">
            {LEGAL_LINKS.map((l) => (
              <li key={l.path}>
                <a href={siteHref(l.path)} className="transition hover:text-gold-300">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <Image
        src="/assets/image/finsckool-logo.png"
        alt=""
        aria-hidden
        width={3861}
        height={825}
        className="pointer-events-none absolute -bottom-6 left-1/2 w-[min(1100px,120%)] -translate-x-1/2 opacity-[0.035]"
      />
    </footer>
  );
}
