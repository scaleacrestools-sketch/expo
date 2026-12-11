import { getFeaturedEvent } from "@/data/events";
import { faqs } from "@/data/content";
import { JsonLd } from "@/components/ui";
import { faqLd } from "@/lib/seo";
import * as S from "@/components/sections";

export default function HomePage() {
  const ev = getFeaturedEvent();
  return (
    <>
      <S.NationalHero ev={ev} />
      <S.StatsBand note="Agra edition figures, as stated in the official event brochure." stats={[{ value: String(ev.totalStalls), label: "Exhibition stalls" }, { value: "2", label: "Days in Agra" }, { value: "Playgroup–12", label: "Classes covered" }, { value: "Free", label: "Family entry" }]} />
      <S.UpcomingExhibition ev={ev} />
      <S.AboutBrand />
      <S.CitiesGrid />
      <S.Audiences ev={ev} />
      <S.WhyParents ev={ev} />
      <S.SchoolCategories />
      <S.Boards />
      <S.ParticipatingSchools />
      <S.KidsCarnival ev={ev} />
      <S.Passport />
      <S.ForSchools ev={ev} />
      <S.Awards />
      <S.Networking />
      <S.Sponsors />
      <S.ExperiencePreview />
      <S.FaqSection limit={10} />
      <S.FinalCta ev={ev} />
      <JsonLd data={faqLd(faqs.slice(0, 10))} />
    </>
  );
}
