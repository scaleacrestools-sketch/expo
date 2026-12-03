import { Mail, MessageCircle, Phone } from "lucide-react";
import { developer, project } from "@/data/project";
import { logos } from "@/lib/assets";
import { ScheduleVisitButton } from "@/components/enquiry/ScheduleVisitButton";

export function ClosingFooter() {
  return (
    <footer className="relative z-30 bg-ink text-cream">
      <div className="mx-auto grid max-w-7xl gap-14 px-5 py-20 sm:px-10 lg:grid-cols-[1.2fr_1fr] lg:px-20">
        <div className="flex flex-col gap-6">
          <img src={logos.light} alt="SID Realtech" width={160} height={89} className="h-16 w-auto self-start" />
          <p className="font-display text-3xl">{project.name}</p>
          <p className="text-cream/70">{project.locationFull}</p>
          <div className="flex flex-wrap gap-3">
            <ScheduleVisitButton />
            <a href={developer.phoneHref} className="btn-outline"><Phone size={16} strokeWidth={1.5} /> Call</a>
            <a href={developer.whatsappHref} target="_blank" rel="noopener" className="btn-outline">
              <MessageCircle size={16} strokeWidth={1.5} /> WhatsApp
            </a>
            <a href={`mailto:${developer.email}`} className="btn-outline"><Mail size={16} strokeWidth={1.5} /> Email</a>
          </div>
        </div>
        <address className="flex flex-col gap-2 text-sm not-italic leading-relaxed text-cream/70">
          <span className="text-xs uppercase tracking-[0.3em] text-gold">Sales office</span>
          <span>{developer.office}</span>
          <a href={developer.phoneHref} className="hover:text-cream">{developer.phoneDisplay}</a>
          <a href={`mailto:${developer.email}`} className="break-all hover:text-cream">{developer.email}</a>
        </address>
      </div>

      <div className="mx-auto flex max-w-7xl flex-col gap-5 border-t border-cream/10 px-5 py-10 text-xs leading-relaxed text-cream/55 sm:px-10 lg:px-20">
        <p>
          <strong className="font-semibold text-cream/80">RERA status: </strong>
          {project.rera.statement}
        </p>
        <p>{project.disclaimer}</p>
        <div className="flex flex-wrap gap-x-6 gap-y-2">
          <a href={developer.legal.privacy} target="_blank" rel="noopener" className="underline-offset-4 hover:underline">Privacy Policy</a>
          <a href={developer.legal.terms} target="_blank" rel="noopener" className="underline-offset-4 hover:underline">Terms &amp; Conditions</a>
          <a href={developer.legal.disclaimer} target="_blank" rel="noopener" className="underline-offset-4 hover:underline">Disclaimer</a>
          <span>© {new Date().getFullYear()} SID Realtech. All rights reserved.</span>
        </div>
      </div>
    </footer>
  );
}
