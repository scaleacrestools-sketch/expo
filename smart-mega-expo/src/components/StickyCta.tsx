"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { MessageCircle, Phone } from "lucide-react";
import { eventPath, getFeaturedEvent } from "@/data/events";
import { site, whatsappLink } from "@/data/site";
import { track } from "@/lib/tracking";

/**
 * Reference behaviour: a floating WhatsApp button on desktop and a bottom action bar on
 * mobile. Both stay out of the way while the hero, a form or the footer is on screen.
 */
export function StickyCta() {
  const pathname = usePathname();
  const [show, setShow] = useState(false);
  useEffect(() => {
    let formInView = false;
    const forms = Array.from(document.querySelectorAll("main form"));
    const update = () => {
      const footer = document.querySelector("footer");
      const nearFooter = footer ? footer.getBoundingClientRect().top < window.innerHeight - 10 : false;
      setShow(window.scrollY > 520 && !formInView && !nearFooter);
    };
    const io = new IntersectionObserver((es) => { es.forEach((e) => ((e.target as HTMLElement).dataset.inView = e.isIntersecting ? "1" : "")); formInView = forms.some((f) => (f as HTMLElement).dataset.inView === "1"); update(); }, { threshold: 0.05 });
    forms.forEach((f) => io.observe(f));
    update(); window.addEventListener("scroll", update, { passive: true }); window.addEventListener("resize", update, { passive: true });
    return () => { io.disconnect(); window.removeEventListener("scroll", update); window.removeEventListener("resize", update); };
  }, [pathname]);
  const ev = getFeaturedEvent();
  if (pathname.startsWith("/admin")) return null;

  let cta = { label: "Visitor Registration", href: eventPath(ev, "register"), wa: "Hello, I would like to know more about visiting the Smart Mega School Admission Expo." };
  if (/exhibit|floor-plan|awards|book-stall/.test(pathname)) cta = { label: "Enquire for a Stall", href: eventPath(ev, "book-stall"), wa: "Hello, I would like to enquire about booking a stall at the Smart Mega School Admission Expo." };
  else if (/sponsorship/.test(pathname)) cta = { label: "Become a Partner", href: "/sponsorship#enquire", wa: "Hello, I would like to discuss sponsorship at the Smart Mega School Admission Expo." };
  const onFormPage = /\/(register|book-stall)$/.test(pathname) || pathname === "/contact-us";

  return (
    <>
      <a href={whatsappLink(cta.wa)} target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp" onClick={() => track("whatsapp_clicked", { placement: "wa_float" })} className={`wa-float ${show ? "" : "is-hidden"}`} tabIndex={show ? 0 : -1}>
        <MessageCircle size={26} aria-hidden /><span>WhatsApp</span>
      </a>
      {!onFormPage && (
        <div className={`mobile-bar ${show ? "is-visible" : ""}`}>
          <Link href={cta.href} className="btn btn-primary" tabIndex={show ? 0 : -1}>{cta.label}</Link>
          <a href={whatsappLink(cta.wa)} target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp" tabIndex={show ? 0 : -1} onClick={() => track("whatsapp_clicked", { placement: "sticky_cta" })} className="btn btn-wa"><MessageCircle size={18} aria-hidden /></a>
          <a href={`tel:${site.contact.phoneE164}`} aria-label={`Call ${site.contact.phoneDisplay}`} tabIndex={show ? 0 : -1} onClick={() => track("phone_clicked", { placement: "sticky_cta" })} className="btn btn-outline"><Phone size={18} aria-hidden /></a>
        </div>
      )}
    </>
  );
}
