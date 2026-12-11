import Link from "next/link";
import { CalendarDays, MessageCircle, Phone } from "lucide-react";
import { Logo } from "./Logo";
import { TrackedLink } from "./TrackedLink";
import { cities, eventPath, getEventsForCity, getFeaturedEvent } from "@/data/events";
import { site, whatsappLink } from "@/data/site";

/** Original decorative skyline: school, monuments and city blocks, drawn for this brand. */
function Skyline() {
  return (
    <svg viewBox="0 0 1200 90" preserveAspectRatio="xMidYMax slice" className="block h-16 w-full md:h-24" aria-hidden>
      <g fill="#1945bc" opacity=".22">
        <rect x="0" y="50" width="70" height="40" /><rect x="80" y="34" width="34" height="56" /><rect x="120" y="56" width="60" height="34" />
        <rect x="520" y="40" width="40" height="50" /><rect x="566" y="22" width="30" height="68" /><rect x="602" y="48" width="56" height="42" />
        <rect x="960" y="30" width="36" height="60" /><rect x="1002" y="52" width="70" height="38" /><rect x="1080" y="38" width="44" height="52" /><rect x="1130" y="58" width="70" height="32" />
      </g>
      <g fill="#112b72">
        {/* school building */}
        <path d="M210 90V52h36V40l34-18 34 18v12h36v38z" /><rect x="272" y="62" width="16" height="28" fill="#ffd52a" /><path d="M280 22V8h14l-4 4 4 4h-12" fill="#e71479" />
        {/* domed monument */}
        <path d="M400 90V60h14V48c0-14 12-22 26-26 14 4 26 12 26 26v12h14v30z" /><rect x="392" y="44" width="6" height="46" /><rect x="482" y="44" width="6" height="46" /><circle cx="440" cy="18" r="3" fill="#ffd52a" />
        {/* arch gate */}
        <path d="M700 90V34h60v56h-18V60a12 12 0 0 0-24 0v30z" /><rect x="694" y="28" width="72" height="8" />
        {/* carnival tent */}
        <path d="M820 90V60l40-28 40 28v30z" /><path d="M860 32V16h12l-3 4 3 4h-10" fill="#ffd52a" /><path d="M836 90V66h12v24zm24 0V66h12v24z" fill="#ffd52a" opacity=".9" />
      </g>
      <rect x="0" y="88" width="1200" height="2" fill="#ffd52a" />
    </svg>
  );
}

const col = "font-[family-name:var(--font-head)] text-[1.3rem] font-bold text-royal";
const lk = "text-[0.95rem] text-ink hover:text-royal hover:underline underline-offset-2";

export function Footer() {
  const ev = getFeaturedEvent();
  return (
    <footer className="relative mt-auto bg-white">
      <div className="hairline" />
      <div className="container-site -mb-6 grid gap-5 pt-10 md:grid-cols-2 lg:px-24">
        {[
          { title: "Exhibitor Enquiries", wa: "Hello, I would like to enquire about a stall at the Smart Mega School Admission Expo.", alt: { label: "Book a stall", href: eventPath(ev, "book-stall") } },
          { title: "Visitor Registration & Assistance", wa: "Hello, I would like help with visitor registration for the Smart Mega School Admission Expo.", alt: { label: "Register free", href: eventPath(ev, "register") } },
        ].map((c) => (
          <div key={c.title} className="on-dark rounded-[var(--radius-lg)] p-6 text-white shadow-[var(--shadow-lg)]" style={{ background: "var(--grad-footer)" }}>
            <h3 className="inline-block rounded-full border border-white/40 px-4 py-1 text-[1.35rem] !text-white">{c.title}</h3>
            <ul className="mt-4 space-y-2.5 font-semibold">
              <li><TrackedLink href={`tel:${site.contact.phoneE164}`} event="phone_clicked" placement="footer_card" className="inline-flex items-center gap-3 hover:underline"><Phone size={17} aria-hidden className="text-yellow" />{site.contact.phoneDisplay} <span className="font-normal text-white/75">· {site.contact.person}</span></TrackedLink></li>
              <li><TrackedLink href={whatsappLink(c.wa)} event="whatsapp_clicked" placement="footer_card" className="inline-flex items-center gap-3 hover:underline"><MessageCircle size={17} aria-hidden className="text-yellow" />Enquire on WhatsApp</TrackedLink></li>
              <li><Link href={c.alt.href} className="inline-flex items-center gap-3 hover:underline"><CalendarDays size={17} aria-hidden className="text-yellow" />{c.alt.label}</Link></li>
            </ul>
          </div>
        ))}
      </div>

      <div className="bg-tint-2 pt-16">
        <div className="container-site grid gap-10 pb-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr_1.1fr]">
          <div>
            <Logo />
            <p className="mt-4 text-[0.95rem] font-semibold text-navy">Organised by {site.organiser}</p>
            <p className="mt-1.5 text-sm text-ink-2">A school admission exhibition platform connecting parents, schools and education brands, city by city.</p>
          </div>
          <div>
            <h3 className={col}>Exhibitions</h3>
            <ul className="mt-3 space-y-2">
              {cities.map((c) => { const e = getEventsForCity(c.slug)[0]; return (
                <li key={c.slug}><Link className={lk} href={e ? eventPath(e) : `/events/${c.slug}`}>{c.name} <span className="text-xs text-ink-2">· {e ? e.dateLabel : c.statusLabel}</span></Link></li>
              ); })}
            </ul>
          </div>
          <div>
            <h3 className={col}>Parents</h3>
            <ul className="mt-3 space-y-2">
              <li><Link className={lk} href={eventPath(ev, "register")}>Free registration</Link></li>
              <li><Link className={lk} href="/for-parents">Why visit</Link></li>
              <li><Link className={lk} href="/participating-schools">Participating schools</Link></li>
              <li><Link className={lk} href="/kids-carnival">Kids Carnival</Link></li>
              <li><Link className={lk} href="/school-passport">School Passport</Link></li>
              <li><Link className={lk} href="/faqs">FAQs</Link></li>
            </ul>
          </div>
          <div>
            <h3 className={col}>Exhibitors</h3>
            <ul className="mt-3 space-y-2">
              <li><Link className={lk} href="/exhibit-with-us">Exhibit with us</Link></li>
              <li><Link className={lk} href={eventPath(ev, "book-stall")}>Book a stall</Link></li>
              <li><Link className={lk} href={eventPath(ev, "floor-plan")}>Floor plan</Link></li>
              <li><Link className={lk} href="/school-excellence-awards">Excellence Awards</Link></li>
              <li><Link className={lk} href="/sponsorship">Sponsorship</Link></li>
            </ul>
          </div>
          <div>
            <h3 className={col}>Company</h3>
            <ul className="mt-3 space-y-2">
              <li><Link className={lk} href="/about-us">About us</Link></li>
              <li><Link className={lk} href="/events">Our exhibitions</Link></li>
              <li><Link className={lk} href="/gallery">Gallery</Link></li>
              <li><Link className={lk} href="/contact-us">Contact us</Link></li>
              <li><TrackedLink className={lk} href={`tel:${site.contact.phoneE164}`} event="phone_clicked" placement="footer">{site.contact.phoneDisplay}</TrackedLink></li>
            </ul>
          </div>
        </div>
        <Skyline />
      </div>
      <div className="on-dark bg-navy-deep text-white">
        <div className="container-site flex flex-col items-center justify-between gap-2 py-3.5 text-[0.8125rem] md:flex-row">
          <p>© {new Date().getFullYear()} {site.organiser}. {site.shortName}.</p>
          <ul className="flex flex-wrap justify-center gap-x-4 gap-y-1">
            <li><Link href="/privacy-policy" className="hover:underline">Privacy Policy</Link></li>
            <li><Link href="/terms-and-conditions" className="hover:underline">Terms & Conditions</Link></li>
            <li><Link href="/cancellation-policy" className="hover:underline">Cancellation Policy</Link></li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
