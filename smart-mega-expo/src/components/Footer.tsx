import Link from "next/link";
import { CalendarDays, Download, LayoutGrid, MapPin, MessageCircle, Phone, User } from "lucide-react";
import { Logo } from "./Logo";
import { TrackedLink } from "./TrackedLink";
import { cities, eventPath, events, getEventsForCity, getFeaturedEvent } from "@/data/events";
import { site, whatsappLink } from "@/data/site";

/** Original decorative skyline drawn for this brand: schools, monuments, city blocks and a carnival. */
function Skyline() {
  return (
    <div className="skyline" aria-hidden>
      <svg viewBox="0 0 1440 124" preserveAspectRatio="xMidYMax slice">
        <defs><linearGradient id="sky-g" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stopColor="#f07a3f" /><stop offset=".5" stopColor="#e2686a" /><stop offset="1" stopColor="#b13f85" /></linearGradient></defs>
        <g fill="url(#sky-g)">
          {/* fort gateway */}
          <path d="M20 124V62h14V50h10v12h10V44c0-10 8-16 18-18 10 2 18 8 18 18v18h10V50h10v12h14v62H96V92a14 14 0 0 0-28 0v32z" /><circle cx="72" cy="20" r="4" />
          <circle cx="150" cy="96" r="10" /><rect x="148" y="100" width="4" height="24" /><circle cx="172" cy="102" r="8" /><rect x="170" y="104" width="4" height="20" />
          {/* school with flag */}
          <path d="M200 124V78h44V62l40-22 40 22v16h44v46h-56V96h-56v28z" /><path d="M283 40V14h3v3l20 6-20 6v11z" />
          <path d="M214 90h14v12h-14zm112 0h14v12h-14zM272 70h24v14h-24z" fill="#fff" opacity=".55" />
          {/* books */}
          <path d="M392 124v-12h52v12zm6-14v-10h44v10zm8-12V88h36v10z" />
          {/* marble dome monument */}
          <path d="M470 124V84h20V70c0-20 16-30 34-36 18 6 34 16 34 36v14h20v40h-34v-22a20 20 0 0 0-40 0v22z" /><path d="M522 34V18h4v16z" /><circle cx="524" cy="14" r="4" />
          <path d="M456 124V58h8v66zm128 0V58h8v66z" /><circle cx="460" cy="52" r="6" /><circle cx="588" cy="52" r="6" />
          {/* memorial arch */}
          <path d="M630 124V56h-6V46h80v10h-6v68h-20V88a14 14 0 0 0-28 0v36z" /><rect x="644" y="36" width="40" height="10" />
          {/* city blocks */}
          <path d="M730 124V70h26v54zm32 0V48h30v76zm36 0V80h24v44z" />
          <path d="M736 78h6v6h-6zm10 0h6v6h-6zm-10 12h6v6h-6zm10 0h6v6h-6zm22-34h6v6h-6zm12 0h6v6h-6zm-12 14h6v6h-6zm12 0h6v6h-6zm-12 14h6v6h-6zm12 0h6v6h-6z" fill="#fff" opacity=".5" />
          {/* metro viaduct */}
          <path d="M840 96h130v6H840zm14 6h8v22h-8zm50 0h8v22h-8zm50 0h8v22h-8z" /><rect x="852" y="80" width="96" height="14" rx="5" /><path d="M860 84h14v6h-14zm20 0h14v6h-14zm20 0h14v6h-14zm20 0h14v6h-14z" fill="#fff" opacity=".55" />
          {/* ferris wheel */}
          <circle cx="1030" cy="70" r="34" fill="none" stroke="url(#sky-g)" strokeWidth="4" /><path d="M1030 36v68M996 70h68M1006 46l48 48m0-48-48 48" stroke="url(#sky-g)" strokeWidth="2" fill="none" /><path d="M1016 124l12-54h4l12 54z" />
          <circle cx="1030" cy="36" r="5" /><circle cx="1030" cy="104" r="5" /><circle cx="996" cy="70" r="5" /><circle cx="1064" cy="70" r="5" />
          {/* carnival tents */}
          <path d="M1090 124V92l34-24 34 24v32z" /><path d="M1123 68V52h3v2l14 4-14 4v6z" /><path d="M1104 124V98h10v26zm30 0V98h10v26z" fill="#fff" opacity=".5" />
          <path d="M1170 124v-22l26-18 26 18v22z" />
          {/* trophy + balloons */}
          <path d="M1250 124v-6h8v-10c-10-3-16-12-16-24h36c0 12-6 21-16 24v10h8v6z" /><ellipse cx="1310" cy="70" rx="10" ry="13" /><ellipse cx="1332" cy="84" rx="9" ry="12" /><path d="M1309 83h2v41h-2zm22 13h2v28h-2z" />
          <path d="M1360 124V74h26v50zm32 0V90h30v34z" />
        </g>
        <rect x="0" y="120" width="1440" height="4" fill="url(#sky-g)" />
      </svg>
    </div>
  );
}

export function Footer() {
  const ev = getFeaturedEvent();
  const stall = eventPath(ev, "book-stall");
  const register = eventPath(ev, "register");
  return (
    <footer className="footer mt-auto">
      <div className="footer-top">
        <div className="ornament" aria-hidden />
        <div className="container-site">
          <div className="fpanels">
            <div className="fpanel">
              <h2 className="fpanel-title">Exhibitor Enquiries</h2>
              <TrackedLink href={`tel:${site.contact.phoneE164}`} event="phone_clicked" placement="footer_panel_exhibitor" className="fpanel-row"><Phone aria-hidden />{site.contact.phoneDisplay} · {site.contact.person}</TrackedLink>
              <TrackedLink href={whatsappLink("Hello, I would like to enquire about a stall at the Smart Mega School Admission Expo.")} event="whatsapp_clicked" placement="footer_panel_exhibitor" className="fpanel-row"><MessageCircle aria-hidden />Enquire on WhatsApp</TrackedLink>
            </div>
            <div className="fpanel">
              <h2 className="fpanel-title">Visitor Registration &amp; Assistance</h2>
              <TrackedLink href={`tel:${site.contact.phoneE164}`} event="phone_clicked" placement="footer_panel_visitor" className="fpanel-row"><Phone aria-hidden />{site.contact.phoneDisplay}</TrackedLink>
              <Link href={register} className="fpanel-row"><CalendarDays aria-hidden />Visitor Registration</Link>
            </div>
          </div>
        </div>
      </div>

      <div className="container-site fgrid">
        <div className="fcol fcol-wide">
          <h3>Organised By</h3>
          <Logo />
          <p className="org mt-3">{site.organiser}</p>
          <p className="mt-1">Organiser of the {site.shortName}, a school admission exhibition platform for parents, schools and education brands.</p>
        </div>
        <div className="fcol">
          <h3>Exhibitions</h3>
          <ul>
            {cities.map((c) => { const e = getEventsForCity(c.slug)[0]; return (
              <li key={c.slug}><Link href={e ? eventPath(e) : `/events/${c.slug}`}>{c.name}{e ? ` ${e.edition}` : ""}{!e && <span className="text-[0.75rem] text-ink-2">· {c.phase === 2 ? "Planned" : "Future"}</span>}</Link></li>
            ); })}
            {cities.length < 2 && events[0] && <>
              <li><Link href={eventPath(events[0], "schedule")}>Event Schedule</Link></li>
              <li><Link href={`${eventPath(events[0])}#venue`}>Venue &amp; Directions</Link></li>
              <li><Link href="/gallery">Gallery</Link></li>
            </>}
          </ul>
        </div>
        <div className="fcol">
          <h3>Parents</h3>
          <ul>
            <li><Link href={register}>Free Visitor Registration</Link></li>
            <li><Link href="/for-parents">Why Visit</Link></li>
            <li><Link href="/participating-schools">Participating Schools</Link></li>
            <li><Link href="/kids-carnival">Kids Carnival</Link></li>
            <li><Link href="/school-passport">School Passport</Link></li>
            <li><Link href="/faqs">FAQ</Link></li>
          </ul>
        </div>
        <div className="fcol fcol-wide">
          <h3>Contact</h3>
          <p className="org mb-2">{site.organiser}</p>
          <ul className="crow">
            <li><User aria-hidden /><span>{site.contact.person}</span></li>
            <li><Phone aria-hidden /><TrackedLink href={`tel:${site.contact.phoneE164}`} event="phone_clicked" placement="footer">{site.contact.phoneDisplay}</TrackedLink></li>
            <li><MessageCircle aria-hidden /><TrackedLink href={whatsappLink("Hello, I have a question about the Smart Mega School Admission Expo.")} event="whatsapp_clicked" placement="footer">WhatsApp the organiser</TrackedLink></li>
            <li className="!items-start"><MapPin aria-hidden className="mt-1" /><span>Agra 2027 venue: {ev.venue.name}, {ev.venue.address}</span></li>
          </ul>
        </div>
        <div className="fcol">
          <h3>Exhibitors</h3>
          <ul className="fres">
            <li><Link href="/exhibit-with-us"><LayoutGrid aria-hidden />Exhibit With Us</Link></li>
            <li><Link href={stall}><CalendarDays aria-hidden />Book a Stall</Link></li>
            <li><Link href={eventPath(ev, "floor-plan")}><MapPin aria-hidden />Floor Plan</Link></li>
            <li><Link href="/school-excellence-awards"><Download aria-hidden className="rotate-180" />Awards &amp; Lucky Draw</Link></li>
            <li><Link href="/sponsorship"><MessageCircle aria-hidden />Sponsorship Enquiry</Link></li>
          </ul>
        </div>
      </div>

      <Skyline />
      <div className="ornament ornament-base" aria-hidden />
      <div className="footer-bottom">
        <div className="container-site flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5 py-3 text-center md:justify-between">
          <span>© {new Date().getFullYear()} {site.organiser}. {site.shortName}.</span>
          <nav aria-label="Legal" className="flex flex-wrap justify-center gap-y-1">
            <Link href="/privacy-policy">Privacy Policy</Link>
            <Link href="/terms-and-conditions">Terms &amp; Conditions</Link>
            <Link href="/cancellation-policy">Cancellation Policy</Link>
            <Link href="/contact-us">Contact</Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
