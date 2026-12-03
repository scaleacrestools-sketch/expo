import { developer, project } from "@/data/project";

export function AboutSection() {
  return (
    <section id="about" aria-labelledby="about-title" className="panel relative z-30 scroll-mt-20 bg-cream text-ink">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-24 sm:px-10 lg:grid-cols-[1.1fr_1fr] lg:px-20 lg:py-36">
        <div className="flex flex-col gap-6">
          <p className="eyebrow eyebrow-dark"><span aria-hidden className="eyebrow-rule" />About SID Realtech</p>
          <h2 id="about-title" className="font-display text-[clamp(2.2rem,4.5vw,3.8rem)] leading-[1.05]">
            {developer.tagline}
          </h2>
        </div>
        <div className="flex flex-col gap-5 leading-relaxed text-ink/80">
          {developer.about.map((p) => (
            <p key={p}>{p}</p>
          ))}
          <p>
            At Ellington 86, that approach shows in {project.construction} construction technology and a single tower of{" "}
            {project.residences} residences.
          </p>
          <a href={developer.website} target="_blank" rel="noopener" className="btn-outline-dark mt-4 self-start">
            Visit sidrealtech.com
          </a>
        </div>
      </div>
    </section>
  );
}
