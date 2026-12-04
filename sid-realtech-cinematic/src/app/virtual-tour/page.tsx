import type { Metadata } from "next";
import { ArrowRight, Hand, Maximize, MousePointer2, SunMedium, ZoomIn } from "lucide-react";
import { PageHero, PageShell, Section } from "@/components/page/PageShell";
import { ROOMS, img } from "@/scene/content";

export const metadata: Metadata = { title: "360° Virtual Tour | Ellington 86 by SID Realtech" };

export default function VirtualTour() {
  const how = [
    { icon: MousePointer2, t: "Drag or swipe", d: "Look in any direction: a full 360° around and up to the ceiling or down to the floor." },
    { icon: ZoomIn, t: "Zoom", d: "Scroll, pinch or use the + and − buttons." },
    { icon: Hand, t: "Walk through doorways", d: "Select a gold doorway marker to move into the next room." },
    { icon: SunMedium, t: "Change the light", d: "Slide between morning, afternoon, sunset and evening without losing your view." },
    { icon: Maximize, t: "Full screen", d: "Hide the panels and fill the screen with the room." },
  ];
  return (
    <PageShell path="/virtual-tour">
      <PageHero image={img("living-dining")} eyebrow="Virtual Tour" title="Walk the residence in 360°">
        Nine connected rooms, each a true 360° panorama. Start in the living room, or pick a room below.
      </PageHero>
      <section className="mx-auto max-w-6xl px-5 pt-10 sm:px-8">
        <a href="/#tour" className="btn-gold">Start the 360° tour <ArrowRight size={16} strokeWidth={1.5} /></a>
        <p className="note mt-4 max-w-3xl"><strong className="text-white">About these visuals.</strong> The living room, master bedroom and balcony show an official SID Realtech visual in the forward view, continued around you with an illustrative 3D surround. The other six rooms are illustrative 3D concept rooms made for this prototype. None of them is an approved architectural render of a specific apartment, a verified layout or a real view from the tower.</p>
      </section>
      <Section eyebrow="How it works" title="Controls">
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {how.map((h) => (
            <li key={h.t} className="card p-5">
              <h.icon className="text-gold-light" size={22} strokeWidth={1.5} />
              <h3 className="mt-3 text-base font-semibold text-white">{h.t}</h3>
              <p className="copy mt-1 text-[0.95rem]">{h.d}</p>
            </li>
          ))}
        </ul>
      </Section>
      <Section eyebrow="Rooms" title="Choose a room">
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {ROOMS.map((r) => (
            <li key={r.id}>
              <a href={`/#tour-${r.id}`} className="card group block h-full overflow-hidden">
                <img src={`/panoramas/thumbs/${r.id}.webp`} alt={`${r.name}: ${r.kind === "official" ? "official visual with illustrative extension" : "illustrative concept room"}`} loading="lazy" className="aspect-[16/10] w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
                <div className="p-5">
                  <h3 className="page-h3 text-white">{r.name}</h3>
                  <p className="note mt-1">{r.kind === "official" ? "Official visual + illustrative 360° extension" : "Illustrative concept room"}</p>
                  <span className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-gold-light">Open 360° view <ArrowRight size={16} /></span>
                </div>
              </a>
            </li>
          ))}
        </ul>
      </Section>
    </PageShell>
  );
}
