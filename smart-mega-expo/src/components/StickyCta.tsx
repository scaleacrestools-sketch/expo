"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { MessageCircle, Phone } from "lucide-react";
import { eventPath, getFeaturedEvent } from "@/data/events";
import { site, whatsappLink } from "@/data/site";
import { track } from "@/lib/tracking";

/** Contextual mobile CTA: parents → free registration, exhibitors → enquire, sponsors → partner. */
export function StickyCta() {
  const pathname = usePathname();
  const [show, setShow] = useState(false);
  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 480);
    onScroll(); window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  const ev = getFeaturedEvent();
  if (pathname.startsWith("/admin")) return null;
  // The form pages already have their primary action on screen.
  if (/\/(register|book-stall)$/.test(pathname) || pathname === "/contact-us") return null;

  let cta = { label: "Register for Free", href: eventPath(ev, "register"), wa: "Hello, I would like to know more about visiting the Smart Mega School Admission Expo." };
  if (/exhibit|floor-plan|awards/.test(pathname)) cta = { label: "Enquire for a Stall", href: eventPath(ev, "book-stall"), wa: "Hello, I would like to enquire about booking a stall at the Smart Mega School Admission Expo." };
  else if (/sponsorship/.test(pathname)) cta = { label: "Become a Partner", href: "/sponsorship#enquire", wa: "Hello, I would like to discuss sponsorship at the Smart Mega School Admission Expo." };

  return (
    <div className={`fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white/97 p-2.5 shadow-[0_-8px_24px_-12px_rgba(17,43,114,0.35)] backdrop-blur transition-transform duration-300 md:hidden ${show ? "translate-y-0" : "translate-y-full"}`} style={{ paddingBottom: "max(0.625rem, env(safe-area-inset-bottom))" }}>
      <div className="flex gap-2">
        <Link href={cta.href} className="btn btn-primary flex-1" tabIndex={show ? 0 : -1}>{cta.label}</Link>
        <a href={whatsappLink(cta.wa)} target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp" tabIndex={show ? 0 : -1} onClick={() => track("whatsapp_clicked", { placement: "sticky_cta" })} className="btn !min-w-[46px] bg-[#1a7f4b] !px-3 text-white"><MessageCircle size={20} aria-hidden /></a>
        <a href={`tel:${site.contact.phoneE164}`} aria-label={`Call ${site.contact.phoneDisplay}`} tabIndex={show ? 0 : -1} onClick={() => track("phone_clicked", { placement: "sticky_cta" })} className="btn btn-outline !min-w-[46px] !px-3"><Phone size={18} aria-hidden /></a>
      </div>
    </div>
  );
}
