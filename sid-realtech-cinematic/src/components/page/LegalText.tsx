interface Doc { source: string; intro: string[]; sections: { title: string; body: string[] }[] }

/** Renders an official legal page verbatim. Short lines after a colon become a list. */
export function LegalText({ doc }: { doc: Doc }) {
  return (
    <div className="prose-page max-w-3xl">
      {doc.intro.map((p) => <p key={p}>{p}</p>)}
      {doc.sections.map((s) => {
        const blocks: (string | string[])[] = [];
        let listMode = false;
        for (const line of s.body) {
          if (listMode && !/[.:]$/.test(line)) {
            const last = blocks[blocks.length - 1];
            if (Array.isArray(last)) last.push(line);
            else blocks.push([line]);
            continue;
          }
          listMode = line.endsWith(":");
          blocks.push(line);
        }
        return (
          <section key={s.title}>
            <h2>{s.title}</h2>
            {blocks.map((b, i) => (Array.isArray(b) ? <ul key={i}>{b.map((li) => <li key={li}>{li}</li>)}</ul> : <p key={i}>{b}</p>))}
          </section>
        );
      })}
    </div>
  );
}
