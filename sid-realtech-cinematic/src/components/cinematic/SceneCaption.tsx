import type { Caption } from "@/data/scenes";

const alignClass: Record<NonNullable<Caption["align"]>, string> = {
  left: "items-start text-left mr-auto max-w-[34rem]",
  right: "items-end text-right ml-auto max-w-[34rem]",
  center: "items-center text-center mx-auto max-w-[52rem]",
};

export function SceneCaption({ caption }: { caption: Caption }) {
  const align = caption.align ?? "left";
  const Heading = (`h${caption.level ?? 2}` as "h1" | "h2" | "h3");
  return (
    <div
      data-caption
      className={`flex has-[h1]:max-w-none flex-col gap-4 ${alignClass[align]}`}
      // Captions start hidden for the timeline; the first caption of a scene at 0 is shown by GSAP.
    >
      {caption.eyebrow && (
        <p className="eyebrow">
          <span aria-hidden className="eyebrow-rule" />
          {caption.eyebrow}
        </p>
      )}
      {caption.stat && (
        <p className="font-serif text-[clamp(3.25rem,9vw,7.5rem)] leading-[0.9] text-cream">{caption.stat}</p>
      )}
      {caption.title && (
        <Heading
          className={`font-display text-cream ${
            caption.level === 1
              ? "text-[clamp(2.8rem,8vw,7rem)] leading-[0.95] tracking-[0.04em] uppercase sm:whitespace-nowrap"
              : "text-[clamp(2rem,3.8vw,3.5rem)] leading-[1.06]"
          }`}
        >
          {caption.title}
        </Heading>
      )}
      {caption.body && (
        <p
          className={`${caption.level === 1 ? "font-serif italic text-[clamp(1.2rem,2.4vw,1.9rem)]" : "text-[clamp(0.95rem,1.3vw,1.1rem)] leading-relaxed"} text-cream/85`}
        >
          {caption.body}
        </p>
      )}
      {caption.statLabel && (
        <p className="text-[0.78rem] font-medium uppercase tracking-[0.32em] text-cream/80">{caption.statLabel}</p>
      )}
    </div>
  );
}
