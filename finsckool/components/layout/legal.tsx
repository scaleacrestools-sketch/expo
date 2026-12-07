export function LegalPage({ title, updated, sections }: { title: string; updated: string; sections: { h: string; p: (string | string[])[] }[] }) {
  return (
    <div className="bg-white py-14">
      <article className="container-page max-w-3xl">
        <p className="eyebrow text-brand-700">Finsckool Career Accelerator</p>
        <h1 className="mt-2 text-[32px] font-bold">{title}</h1>
        <p className="mt-2 text-[13px] text-ink-400">Last updated: {updated}</p>
        <div className="mt-4 rounded-lg border border-dashed border-amber-300 bg-warning-soft px-4 py-3 text-[13px] text-amber-900">Draft for review. This text describes how the platform is designed to operate and must be reviewed by Finsckool’s legal adviser before launch.</div>
        {sections.map((s) => (
          <section key={s.h} className="mt-8">
            <h2 className="text-lg font-bold">{s.h}</h2>
            {s.p.map((x, i) => Array.isArray(x)
              ? <ul key={i} className="mt-3 list-disc space-y-1.5 pl-5 text-[14.5px] leading-relaxed text-ink-700">{x.map((li) => <li key={li}>{li}</li>)}</ul>
              : <p key={i} className="mt-3 text-[14.5px] leading-relaxed text-ink-700">{x}</p>)}
          </section>
        ))}
      </article>
    </div>
  );
}
