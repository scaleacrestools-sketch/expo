import { JsonLd, PageHero } from "@/components/ui";
import { FaqList, FinalCta } from "@/components/sections";
import { faqs } from "@/data/content";
import { getFeaturedEvent } from "@/data/events";
import { breadcrumbLd, faqLd, pageMeta } from "@/lib/seo";

export const metadata = pageMeta("FAQs | School Admission Expo & Kids Carnival", "Answers about free parent entry, registration, eligible classes, stall booking and pricing, sponsorship, the Kids Carnival, the School Passport and future cities.", "/faqs");

const groups = [["parents", "For parents"], ["schools", "For schools"], ["sponsors", "For sponsors"], ["general", "General"]] as const;

export default function Page() {
  return (
    <>
      <PageHero eyebrow="FAQs" title="Questions," accent="Answered" lead="If yours is not here, call or message us." image="counselling" crumbs={[{ label: "FAQs" }]} />
      <section className="section bg-geo">
        <div className="container-site max-w-5xl space-y-12">
          {groups.map(([g, label]) => (
            <div key={g}><h2 className="h-section mb-5 !text-[1.9rem]">{label}</h2><FaqList items={faqs.filter((f) => f.group === g)} /></div>
          ))}
        </div>
      </section>
      <FinalCta ev={getFeaturedEvent()} />
      <JsonLd data={[breadcrumbLd([{ label: "FAQs", href: "/faqs" }]), faqLd(faqs)]} />
    </>
  );
}
