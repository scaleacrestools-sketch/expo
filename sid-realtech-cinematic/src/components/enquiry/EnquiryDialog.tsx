"use client";

import { useEffect, useRef } from "react";
import { MessageCircle, Phone, X } from "lucide-react";
import { developer } from "@/data/project";
import { EnquiryForm } from "./EnquiryForm";

/** Book-a-visit dialog used inside the cinematic experience. */
export function EnquiryDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      aria-labelledby="enquiry-title"
      className="enquiry-dialog m-auto max-h-[calc(100dvh-1.5rem)] w-[min(40rem,calc(100vw-1.5rem))] overflow-y-auto rounded-2xl bg-[#14110e] p-0 text-cream backdrop:bg-ink/80"
    >
      <div data-scrollable className="flex flex-col gap-5 border border-cream/15 p-5 sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="eyebrow">Ellington 86</p>
            <h2 id="enquiry-title" className="page-h3 mt-2 text-white">Book a visit</h2>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="round-btn h-12 w-12">
            <X size={22} strokeWidth={1.5} />
          </button>
        </div>
        <EnquiryForm compact />
        <div className="grid grid-cols-2 gap-2 border-t border-cream/15 pt-5">
          <a href={developer.phoneHref} className="btn-line"><Phone size={16} strokeWidth={1.5} /> {developer.phoneDisplay}</a>
          <a href={developer.whatsappHref} target="_blank" rel="noopener" className="btn-line"><MessageCircle size={16} strokeWidth={1.5} /> WhatsApp</a>
        </div>
      </div>
    </dialog>
  );
}
