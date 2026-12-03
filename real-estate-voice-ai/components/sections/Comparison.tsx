import { Check, Minus, CircleDot, Settings2 } from "lucide-react";
import { Section, SectionHeader } from "@/components/ui/Section";
import { comparison } from "@/data/content";

function Cell({ v, ours }: { v: string; ours?: boolean }) {
  const tone = v === "Supported by design" ? "ok" : v === "Limited" ? "limited" : v === "Configurable" || v === "Possible" ? "cfg" : "neutral";
  const Icon = tone === "ok" ? Check : tone === "limited" ? Minus : tone === "cfg" ? Settings2 : CircleDot;
  return (
    <span className={`inline-flex items-center gap-1.5 text-[13.5px] ${ours ? "font-medium text-ink" : "text-ink-2"}`}>
      <span className={`flex h-5 w-5 items-center justify-center rounded-full ${tone === "ok" ? "bg-lavender-light text-purple" : tone === "limited" ? "bg-app-2 text-ink-3" : tone === "cfg" ? "bg-app text-ink-2" : "bg-app text-ink-2"}`}><Icon size={12} /></span>
      {v}
    </span>
  );
}

export function Comparison() {
  return (
    <Section id="compare" tone="white" className="py-20 sm:py-28">
      <SectionHeader eyebrow={comparison.eyebrow} heading={comparison.heading} description={comparison.description} max="max-w-[720px]" />
      <div className="app-card mt-12 overflow-hidden">
        <div className="scroll-x" tabIndex={0} aria-label="Feature comparison table, scroll horizontally on small screens" data-testid="comparison-scroll">
          <table className="w-full min-w-[720px] text-left">
            <caption className="sr-only">Comparison of planned AI platform, manual sales team and basic IVR</caption>
            <thead>
              <tr className="border-b border-line">
                <th scope="col" className="px-5 py-3.5 text-[13px] font-medium text-ink-3">Features</th>
                {comparison.columns.map((c, i) => <th key={c} scope="col" className={`px-5 py-3.5 text-[13px] font-medium ${i === 0 ? "bg-lavender-light/60 text-purple-deep" : "text-ink-2"}`}>{c}</th>)}
              </tr>
            </thead>
            <tbody>
              {comparison.rows.map((r) => (
                <tr key={r[0]} className="border-b border-line-soft last:border-0">
                  <th scope="row" className="px-5 py-3 text-[14px] font-medium text-ink">{r[0]}</th>
                  {r.slice(1).map((v, i) => <td key={i} className={`px-5 py-3 ${i === 0 ? "bg-lavender-light/40" : ""}`}><Cell v={v} ours={i === 0} /></td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <p className="t-micro mt-4 text-ink-3">“Supported by design” describes planned product capabilities, not measured performance. Scalability depends on telephony infrastructure and regulatory constraints.</p>
    </Section>
  );
}
