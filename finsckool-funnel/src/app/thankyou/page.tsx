import type { Metadata } from "next";
import { ArrowRight, CheckCircle2, Mail, MessageCircle, Phone } from "lucide-react";
import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
import { ButtonLink } from "@/components/ui/Button";
import { CONTACT, PT_APPLY_PATH, PT_PATH } from "@/lib/placement-track/config";

export const metadata: Metadata = {
  title: { absolute: "Thank you | Finsckool" },
  robots: { index: false, follow: false },
};

/** Site-wide "Submission received" page the enquiry modal redirects to (live: /thankyou). */
export default function ThankYouPage() {
  return (
    <>
      <Header />
      <main id="main" className="relative overflow-hidden bg-cream-200">
        <div className="bg-ledger absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" aria-hidden />
        <div className="container-x relative flex min-h-[70dvh] items-center justify-center py-16 sm:py-24">
          <div className="w-full max-w-xl animate-rise rounded-[1.75rem] border border-line bg-white p-7 text-center shadow-lift sm:p-10">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-success-50 text-success-600">
              <CheckCircle2 className="h-7 w-7" aria-hidden />
            </span>
            <p className="eyebrow mt-6 justify-center">Submission received</p>
            <h1 className="mt-3 text-[34px] font-bold tracking-tight text-ink-900 sm:text-[42px]">
              Thank <span className="accent text-gold-700">you!</span>
            </h1>
            <p className="mx-auto mt-3 max-w-md text-[17px] leading-relaxed text-ink-600">
              Our Finsckool team will connect with you shortly. We&apos;re excited to be part of your finance career journey.
            </p>
            <div className="mt-8 rounded-2xl border border-line bg-cream-100 p-5 text-left">
              <p className="text-sm font-semibold text-ink-900">What happens next</p>
              <ul className="mt-3 space-y-2.5 text-sm text-ink-600">
                <li className="flex gap-2.5">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-gold-700" aria-hidden /> A counsellor calls you on the number you shared.
                </li>
                <li className="flex gap-2.5">
                  <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-gold-700" aria-hidden /> Keep WhatsApp handy — that&apos;s where we follow up.
                </li>
                <li className="flex gap-2.5">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-gold-700" aria-hidden /> Questions now? Call{" "}
                  <a href={CONTACT.phoneHref} className="font-semibold text-ink-900">
                    {CONTACT.phoneDisplay}
                  </a>{" "}
                  or email{" "}
                  <a href={`mailto:${CONTACT.email}`} className="font-semibold text-ink-900">
                    {CONTACT.email}
                  </a>
                </li>
              </ul>
            </div>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <ButtonLink href={PT_APPLY_PATH} variant="primary" size="lg" iconRight={<ArrowRight className="h-4 w-4" aria-hidden />}>
                Start my free application
              </ButtonLink>
              <ButtonLink href={PT_PATH} variant="outline" size="lg">
                Back to the program
              </ButtonLink>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
