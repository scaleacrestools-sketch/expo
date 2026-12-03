import { flags, floorPlans, project } from "@/data/project";
import { FloorPlanViewer } from "@/components/floorplans/FloorPlanViewer";
import { ScheduleVisitButton } from "@/components/enquiry/ScheduleVisitButton";

export function ResidencesPanel() {
  const showPlans = flags.floorPlansAvailable && floorPlans.length > 0;
  return (
    <section aria-labelledby="residences-title" className="panel relative z-30 bg-ink">
      <div className="mx-auto grid max-w-7xl gap-14 px-5 py-24 sm:px-10 lg:grid-cols-[1fr_1.2fr] lg:px-20 lg:py-36">
        <div className="flex flex-col gap-6">
          <p className="eyebrow"><span aria-hidden className="eyebrow-rule" />Residences</p>
          <h2 id="residences-title" className="font-display text-[clamp(2.2rem,4.5vw,3.8rem)] leading-[1.05] text-cream">
            58 exclusive residences. Four to a floor.
          </h2>
          <p className="max-w-md leading-relaxed text-cream/75">{project.description[0]}</p>
        </div>

        <div className="flex flex-col gap-10">
          <dl className="grid grid-cols-1 border-t border-cream/15 sm:grid-cols-2">
            {project.configurations.map((c) => (
              <div key={c.type} className="flex flex-col gap-2 border-b border-cream/15 py-7 sm:odd:pr-8 sm:even:border-l sm:even:pl-8">
                <dt className="font-serif text-4xl text-cream">{c.type}</dt>
                <dd className="text-sm uppercase tracking-[0.2em] text-cream/70">
                  {c.carpetAreaLabel} · {c.carpetArea}
                </dd>
                <dd className="text-sm text-cream/55">Saleable area: {c.saleable}</dd>
              </div>
            ))}
            <div className="flex flex-col gap-2 border-b border-cream/15 py-7 sm:pr-8">
              <dt className="text-xs uppercase tracking-[0.3em] text-gold">Starting price</dt>
              <dd className="font-serif text-3xl text-cream">{project.priceFrom}</dd>
            </div>
            <div className="flex flex-col gap-2 border-b border-cream/15 py-7 sm:border-l sm:pl-8">
              <dt className="text-xs uppercase tracking-[0.3em] text-gold">Expected possession</dt>
              <dd className="font-serif text-3xl text-cream">{project.possession}</dd>
              <dd className="text-xs text-cream/55">{project.possessionNote}</dd>
            </div>
          </dl>

          {showPlans ? (
            <FloorPlanViewer plans={floorPlans} />
          ) : (
            <div className="flex flex-col items-start gap-4 border border-cream/15 p-7">
              <p className="text-xs uppercase tracking-[0.3em] text-gold">Floor plans</p>
              <p className="text-cream/75">Detailed floor plans are shared on request with the SID Realtech team.</p>
              <ScheduleVisitButton label="Request floor plans" />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
