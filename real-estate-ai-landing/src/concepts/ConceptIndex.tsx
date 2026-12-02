import { ArrowUpRight } from 'lucide-react';
import { brand } from '../config/brand';
import { LogoMark } from '../components/ui/Logo';
import { conceptMeta, type ConceptId } from './shared';

const notes: Record<ConceptId, { summary: string; points: string[]; mobile: string }> = {
  a: {
    summary: 'A dark-purple, asymmetric split. The approved copy sits on the left; a working white calling interface sits on the right, so the first thing a visitor meets is the voice product itself.',
    points: [
      'The four supporting features double as the sample-call selector: choosing one changes the call you hear.',
      'Real recordings in English, Hinglish and Hindi, with a synced transcript, speaker indicators, CRM fields that fill in as answers are spoken, and a call outcome.',
      'Signature motif: thin voice-ribbon lines drift behind the card, and rings swell with the live audio level.',
    ],
    mobile: 'Headline and both buttons first, then a compact player with the sample selector inside it and only the two latest transcript lines.',
  },
  b: {
    summary: 'An editorial heading (headline left, description and buttons right) above one light canvas, where a single lead travels the whole journey along a drawn path.',
    points: [
      'An incoming-lead notification, then six white product cards: New Enquiry, AI Calling, Buyer Qualification, WhatsApp Follow-up, Site Visit Booking and CRM Sync. Each has its own small product visual.',
      'The path fills as the lead advances; finished steps get a tick; a caption explains the current step. Any step can be clicked.',
      'Tells the complete product story without a dashboard. Voice is one step of six rather than the lead idea.',
    ],
    mobile: 'A vertical connected timeline; the active step expands to show its visual and caption.',
  },
  c: {
    summary: 'An off-white page with very large type, one serif-italic accent, hairline rules and an asymmetric bento of four tiles.',
    points: [
      'Violet voice tile: the current line of the sample call set in large type, with play, waveform and language switch.',
      'White qualification tile fed by the same call, an ink appointment tile that selects a day and slot, and a white CRM pipeline strip whose status updates as the call and booking finish.',
      'The numbered feature list on the left selects the sample call. The lightest, most enterprise-looking of the three.',
    ],
    mobile: 'Headline, buttons, then the four tiles stacked, then the feature list.',
  },
};

/** Concept selection page (/concepts). Each preview is the live route in a scaled frame. */
export function ConceptIndex() {
  return (
    <div className="cx min-h-screen bg-[#f6f5f1] text-[#0c0a1d]" data-testid="concept-index">
      <div className="mx-auto max-w-[1240px] px-5 py-10 sm:px-8 sm:py-14">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#0c0a1d]/15 pb-4">
          <span className="flex items-center gap-2.5"><LogoMark size={26} /><span className="text-[15.5px] font-semibold tracking-[-0.03em]">{brand.productName}</span></span>
          <a href="/" className="text-[13.5px] font-medium underline underline-offset-4">Current website (unchanged)</a>
        </div>
        <p className="cx-label mt-8 text-[#6a3ff0]">Hero design review</p>
        <h1 className="cx-display mt-3 text-[38px] sm:text-[60px]">Three hero options. <span className="cx-serif text-[#6a3ff0]">Choose one.</span></h1>
        <p className="mt-4 max-w-[640px] text-[16.5px] leading-relaxed text-[#0c0a1d]/70">Each is a working, responsive prototype with the approved headline, description and buttons. Nothing else on the website has been changed; the current website stays live while you review.</p>

        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          {(Object.keys(conceptMeta) as ConceptId[]).map((id) => (
            <article key={id} className="flex flex-col overflow-hidden rounded-[24px] border border-[#0c0a1d]/12 bg-white" data-testid={`concept-card-${id}`}>
              <a href={conceptMeta[id].path} className="group relative block aspect-[16/10] overflow-hidden border-b border-[#0c0a1d]/10 bg-[#0c0a1d]" aria-label={`Open option ${conceptMeta[id].n}: ${conceptMeta[id].name}`}>
                <iframe src={conceptMeta[id].path} title={`Option ${conceptMeta[id].n} preview`} loading="lazy" tabIndex={-1} aria-hidden="true" className="pointer-events-none absolute left-0 top-0 h-[900px] w-[1440px] origin-top-left" style={{ transform: 'scale(var(--s))' }} ref={(el) => { if (el?.parentElement) { const set = () => el.style.setProperty('--s', String(el.parentElement!.clientWidth / 1440)); set(); new ResizeObserver(set).observe(el.parentElement); } }} />
                <span className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-white text-[#0c0a1d] opacity-0 shadow transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100"><ArrowUpRight size={16} /></span>
              </a>
              <div className="flex flex-1 flex-col p-5">
                <p className="flex items-center gap-2 text-[12px] font-semibold text-[#6a3ff0]">OPTION {conceptMeta[id].n}{conceptMeta[id].note && <span className="rounded-full bg-[#f3efff] px-2 py-0.5 text-[11px] font-medium normal-case">{conceptMeta[id].note}</span>}</p>
                <h2 className="mt-1.5 text-[21px] font-semibold tracking-[-0.03em]">{conceptMeta[id].name}</h2>
                <p className="mt-2 text-[14px] leading-relaxed text-[#0c0a1d]/70">{notes[id].summary}</p>
                <ul className="mt-3 space-y-1.5 text-[13.5px] leading-relaxed text-[#0c0a1d]/70">{notes[id].points.map((p) => <li key={p} className="flex gap-2"><span className="mt-[9px] h-1 w-1 flex-none rounded-full bg-[#6a3ff0]" />{p}</li>)}</ul>
                <p className="mt-3 text-[13px] text-[#0c0a1d]/60"><b className="font-semibold text-[#0c0a1d]">On phones:</b> {notes[id].mobile}</p>
                <a href={conceptMeta[id].path} className="cx-btn cx-btn-ink mt-5 w-full" data-testid={`open-${id}`}>Open option {conceptMeta[id].n}<ArrowUpRight size={15} /></a>
              </div>
            </article>
          ))}
        </div>
        <p className="mt-8 text-[12.5px] text-[#0c0a1d]/55">All sample calls are simulated and voiced with licensed text-to-speech voices. Names and figures are demonstration data.</p>
      </div>
    </div>
  );
}
