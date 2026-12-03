import { Building2, Handshake, UserRoundSearch, Megaphone, Users } from "lucide-react";
import { builtFor } from "@/data/content";

const icons = [Building2, Handshake, UserRoundSearch, Megaphone, Users];

export function BuiltFor() {
  const items = builtFor.audiences.map((a, i) => ({ label: a, Icon: icons[i] }));
  const doubled = [...items, ...items];
  return (
    <section id="built-for" className="border-y border-line bg-surface" data-testid="built-for">
      <div className="container-x flex flex-col gap-5 py-7 md:flex-row md:items-center md:gap-10">
        <p className="t-h4 shrink-0 text-ink md:max-w-[220px]">{builtFor.heading}</p>
        <div className="marquee relative min-w-0 flex-1 overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]" aria-label="Industry audiences">
          <ul className="marquee-track items-center gap-10">
            {doubled.map(({ label, Icon }, i) => (
              <li key={i} className="flex shrink-0 items-center gap-2.5 text-[15px] font-medium text-ink-2" aria-hidden={i >= items.length}>
                <span className="flex h-8 w-8 items-center justify-center rounded-[8px] border border-line bg-app text-ink"><Icon size={15} /></span>
                {label}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
