import { ArrowUpRight } from 'lucide-react';
import { concepts } from './kit';

type Ref = { site: string; url: string; img: string; took: string };
type Spec = { id: string; direction: string; layout: string; focus: string; motion: string; mobile: string; type: { name: string; sample: string; css: React.CSSProperties; note: string }; palette: [string, string][]; refs: Ref[]; tradeoff: string };

const R = {
  bland: { site: 'Bland', url: 'https://www.bland.ai', img: '/v6/ref/bland.jpg' }, vapi: { site: 'Vapi', url: 'https://vapi.ai', img: '/v6/ref/vapi.jpg' }, retell: { site: 'Retell AI', url: 'https://www.retellai.com', img: '/v6/ref/retell.jpg' },
  eleven: { site: 'ElevenLabs Agents', url: 'https://elevenlabs.io/agents', img: '/v6/ref/elevenlabs.jpg' }, synth: { site: 'Synthflow', url: 'https://synthflow.ai', img: '/v6/ref/synthflow.jpg' }, linear: { site: 'Linear', url: 'https://linear.app', img: '/v6/ref/linear.jpg' },
  attio: { site: 'Attio', url: 'https://attio.com', img: '/v6/ref/attio.jpg' }, huvo: { site: 'HUVO', url: 'https://huvo.ai', img: '/v6/ref/huvo.jpg' }, agenly: { site: 'Agenly', url: 'https://agenly.framer.ai', img: '/v6/ref/agenly.jpg' },
};
const serif = { fontFamily: "'Fraunces',serif", fontWeight: 380, letterSpacing: '-0.035em' }; const geist = { fontFamily: "'Geist',sans-serif", fontWeight: 550, letterSpacing: '-0.045em' };

const SPECS: Spec[] = [
  { id: '01', direction: 'An editorial page about a conversation. Warm paper, a large serif headline, and the spoken line set like a pull quote.',
    layout: 'Two columns, left-aligned. Copy on the left; one voice card on the right with the qualification result tucked under its lower edge. Capabilities run along the bottom as a numbered index.',
    focus: 'The AI conversation: who is speaking, what was said, what was captured.', motion: 'Each spoken line rises in as type; captured fields tick in; a single ring pulses from the play button while audio plays.',
    mobile: 'Headline and actions first, then the voice card, the result card and a two-column index.',
    type: { name: 'Fraunces (display) + Geist (text)', sample: 'qualified buyers.', css: { ...serif, fontStyle: 'italic', color: '#5b3df5' }, note: 'Light serif, italic accent in violet' },
    palette: [['#f5f2ec', 'Paper'], ['#15121f', 'Ink'], ['#5b3df5', 'Violet'], ['#fbf9f5', 'Card'], ['#15803d', 'Captured']],
    refs: [{ ...R.bland, took: 'Warm off-white ground, a single player card as the hero visual, one restrained accent colour.' }, { ...R.retell, took: 'A thin, large serif headline set left, instead of a bold sans.' }, { ...R.eleven, took: 'Hairline rules as structure and a light headline weight.' }],
    tradeoff: 'Calm and distinctive; shows calling and qualification, not WhatsApp or booking.' },
  { id: '02', direction: 'A dark stage with one object: a voice sphere made of points and wave lines that moves with the audio and changes colour with the speaker.',
    layout: 'Headline anchored bottom-left; the sphere fills the right half and is itself the play button. The call appears as captions beneath it. No cards, no dashboard.',
    focus: 'Hearing the agent. The page is built around pressing play.', motion: 'Canvas animation: the sphere rotates slowly; its surface and seven latitude lines ripple with the live audio level; violet for the agent, warm for the buyer.',
    mobile: 'Headline, then the sphere and captions, then the actions, then a ruled capability list.',
    type: { name: 'Geist', sample: 'qualified buyers.', css: { ...geist, color: '#b9a6ff', background: '#07060d', padding: '2px 10px', borderRadius: 8 }, note: 'Tight grotesque, large, one lilac phrase' },
    palette: [['#07060d', 'Stage'], ['#ffffff', 'Type'], ['#b9a6ff', 'Lilac'], ['#7c5cff', 'Agent'], ['#ffd0a0', 'Buyer']],
    refs: [{ ...R.vapi, took: 'A dark, atmospheric field behind left-set type, with the call control inside the hero.' }, { ...R.huvo, took: 'A wave-like mesh as the only decoration on a black page.' }, { ...R.bland, took: 'An orb as the thing you click to hear the product.' }],
    tradeoff: 'The most memorable and the least literal: it says "voice" at once but shows no product screens.' },
  { id: '03', direction: 'Real estate identity first. An original dusk-tower artwork fills half the page; the product sits on it as three overlays.',
    layout: 'A full-height artwork plate bleeding off the top and right; headline with a drawn underline on the left; a call pill, a qualification card and a site-visit card pinned to one highlighted home by leader lines.',
    focus: 'The link between a property and the conversation about it.', motion: 'Windows light up as the call progresses; leader lines flow; the site-visit card picks a day, then a slot, then confirms.',
    mobile: 'The artwork becomes a banner with the live call pinned to it; copy and actions follow; the two cards stack.',
    type: { name: 'Inter Display + Geist Mono labels', sample: 'qualified buyers.', css: { fontFamily: "'Inter Display V2',sans-serif", fontWeight: 500, letterSpacing: '-0.05em', borderBottom: '4px solid #5b3df5' }, note: 'Neutral sans with an underline, square bullets' },
    palette: [['#eceae6', 'Stone'], ['#15121f', 'Ink'], ['#5b3df5', 'Violet'], ['#3b3270', 'Dusk'], ['#ffdcaa', 'Window light']],
    refs: [{ ...R.retell, took: 'An image-led hero with small call chips laid over the picture.' }, { ...R.synth, took: 'A call told as outcome chips floating on an image.' }, { ...R.huvo, took: 'Real-estate content of the overlays: qualification fields and site-visit booking.' }],
    tradeoff: 'Strongest real-estate identity. The artwork is an illustration; a licensed photograph could replace it later.' },
  { id: '04', direction: 'A product story told on one stage. One enquiry is followed through six scenes; a CRM record gains a line with each.',
    layout: 'Asymmetric: a narrow copy column and a wide dark stage. A six-step rail, one large white component at a time, and a persistent record joined to it by a thread.',
    focus: 'The whole journey: enquiry, call, qualification, WhatsApp, site visit, CRM update.', motion: 'Film-strip transitions (in from the right); the rail fills; the record adds a line per scene. Hovering pauses; any step can be picked.',
    mobile: 'Copy and actions, then the stage with the rail on top, the scene, and the record as a two-column list.',
    type: { name: 'Geist', sample: 'Scene 3 of 6', css: { fontFamily: "'Geist Mono',monospace", fontSize: 16, letterSpacing: '.06em', textTransform: 'uppercase', color: '#5b3df5' }, note: 'Medium-size sans headline; mono scene labels' },
    palette: [['#f4f2f9', 'Page'], ['#120f26', 'Stage'], ['#ffffff', 'Component'], ['#c9bcff', 'Thread'], ['#128c5e', 'WhatsApp']],
    refs: [{ ...R.linear, took: 'Real, readable product UI as the hero, with a clear order of events.' }, { ...R.bland, took: 'A call pathway drawn as connected steps.' }, { ...R.huvo, took: 'The enquiry-to-booked-visit sequence as the narrative.' }],
    tradeoff: 'Explains the most. The headline is smaller, and it rewards a visitor who watches for 20 seconds.' },
  { id: '05', direction: 'Enterprise calm. A neutral page, hairlines, one typeface, and four product fragments large enough to read.',
    layout: 'Headline left with description and actions on its baseline at the right; a capability index; an asymmetric bento: lead inbox (large), sample call, site visits, reactivation.',
    focus: 'Product credibility: what a sales manager would see on a working day.', motion: 'Minimal. One lead status advances; the call plays; hovering a capability outlines the tile that shows it.',
    mobile: 'Headline, actions, a scrolling capability index; the call tile first, then the inbox as cards, then the two small tiles.',
    type: { name: 'Geist', sample: 'qualified buyers.', css: { fontFamily: "'Geist',sans-serif", fontWeight: 600, letterSpacing: '-0.045em' }, note: 'Semibold, tight, all ink' },
    palette: [['#fafafa', 'Page'], ['#0f0f12', 'Ink'], ['#e6e6ea', 'Hairline'], ['#5b3df5', 'Violet (active only)'], ['#15803d', 'Booked']],
    refs: [{ ...R.linear, type: undefined, took: 'Type scale, hairlines and restraint.' } as Ref, { ...R.attio, took: 'A list that selects the diagram beside it; cells divided by hairlines.' }, { ...R.synth, took: 'Headline on the left with the actions at the right of the same row.' }],
    tradeoff: 'The safest and most "enterprise"; the least emotional of the five.' },
];

/** /v6 — the design review page: five concepts with previews, references, palette, type, motion and links. */
export function Review() {
  return (
    <div className="v6 min-h-screen bg-[var(--paper)]" data-testid="v6-review">
      <header className="mx-auto max-w-[1320px] px-5 pb-10 pt-12 sm:px-8 lg:pt-20">
        <p className="v6-mono flex items-center gap-3 text-[var(--ink-2)]"><span className="h-px w-8 bg-[var(--ink)]" />V6 design review · for selection</p>
        <h1 className="v6-serif v6-balance mt-6 max-w-[980px] text-[42px] sm:text-[64px] lg:text-[84px]">Five different directions for the <em className="text-[var(--violet)]">first screen.</em></h1>
        <p className="v6-pretty mt-6 max-w-[680px] text-[17px] leading-[1.6] text-[var(--ink-2)] sm:text-[19px]">Each concept has its own layout, typeface treatment, motion idea and phone composition. All five use the same approved headline, description and three actions, and all are working prototypes with a playable sample call. The current website is unchanged.</p>
        <div className="mt-8 flex flex-wrap gap-3"><a href="/v6/site" className="v6-btn v6-btn-solid" data-testid="v6-open-site">Improved full page<ArrowUpRight size={16} /></a><a href="/" className="v6-btn v6-btn-line">Current website</a></div>
        <nav aria-label="Concepts" className="mt-12 grid grid-cols-1 border-t border-[var(--ink)] sm:grid-cols-5">{concepts.map((c) => <a key={c.id} href={`#c${c.id}`} className="group border-b border-[var(--rule)] py-4 pr-4 sm:border-b-0"><span className="v6-mono text-[var(--violet)]">{c.id}</span><span className="mt-1 block text-[15px] font-semibold tracking-[-0.01em] group-hover:underline">{c.name}</span><span className="mt-0.5 block text-[13px] text-[var(--ink-2)]">{c.tone}</span></a>)}</nav>
      </header>

      {SPECS.map((s, k) => { const c = concepts[k]; const n = `hero-concept-${s.id}`;
        return (
          <section key={s.id} id={`c${s.id}`} aria-label={`Concept ${s.id}: ${c.name}`} className={`scroll-mt-6 border-t border-[var(--rule)] ${k % 2 ? 'bg-white' : ''}`} data-testid={`v6-review-${s.id}`}>
            <div className="mx-auto max-w-[1320px] px-5 py-14 sm:px-8 lg:py-20">
              <div className="grid grid-cols-[minmax(0,1fr)] gap-x-12 gap-y-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-end">
                <div><p className="v6-serif text-[64px] text-[var(--violet)] sm:text-[88px]">{s.id}</p><h2 className="v6-serif mt-1 text-[34px] sm:text-[46px]">{c.name}</h2></div>
                <div><p className="text-[17px] leading-[1.6] text-[var(--ink-2)]">{s.direction}</p><div className="mt-5 flex flex-wrap gap-2.5"><a href={c.path} className="v6-btn v6-btn-solid !min-h-[44px]" data-testid={`v6-open-${s.id}`}>Open working prototype<ArrowUpRight size={15} /></a><a href={`/v6/videos/${n}-desktop.mp4`} className="v6-btn v6-btn-line !min-h-[44px]">Desktop video</a><a href={`/v6/videos/${n}-mobile.mp4`} className="v6-btn v6-btn-line !min-h-[44px]">Mobile video</a><a href={`/v6/moodboards/moodboard-${s.id}.jpg`} className="v6-btn v6-btn-text !min-h-[44px]">Moodboard</a></div></div>
              </div>

              {/* Previews */}
              <div className="mt-10 grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-[minmax(0,1fr)_230px]">
                <a href={c.path} className="block overflow-hidden rounded-[18px] border border-[var(--rule)] bg-white"><img src={`/v6/shots/${n}-desktop.jpg`} alt={`Concept ${s.id} on desktop`} loading="lazy" width={1920} height={1080} className="block h-auto w-full" /></a>
                <a href={c.path} className="mx-auto block max-h-[520px] w-[230px] overflow-hidden rounded-[26px] border border-[var(--rule)] bg-white"><img src={`/v6/shots/${n}-mobile.jpg`} alt={`Concept ${s.id} on a phone`} loading="lazy" width={390} height={844} className="block h-auto w-full" /></a>
              </div>

              <div className="mt-10 grid grid-cols-[minmax(0,1fr)] gap-x-12 gap-y-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
                <dl className="border-t border-[var(--ink)] text-[15px]">{[['Layout', s.layout], ['Focus', s.focus], ['Animation', s.motion], ['Phone composition', s.mobile], ['Trade-off', s.tradeoff]].map(([a, b]) => <div key={a} className="grid grid-cols-[minmax(0,1fr)] gap-x-6 gap-y-1 border-b border-[var(--rule)] py-3.5 sm:grid-cols-[150px_minmax(0,1fr)]"><dt className="v6-mono pt-1 text-[var(--ink-3)]">{a}</dt><dd className="leading-relaxed text-[var(--ink-2)]">{b}</dd></div>)}</dl>
                <div>
                  <p className="v6-mono text-[var(--ink-3)]">Colour</p>
                  <ul className="mt-3 grid grid-cols-5 gap-2">{s.palette.map(([hex, name]) => <li key={hex + name}><span className="block h-14 rounded-xl border border-[var(--rule)]" style={{ background: hex }} /><span className="mt-1.5 block text-[12px] font-medium leading-tight">{name}</span><span className="v6-mono !text-[10px] !tracking-normal text-[var(--ink-3)]">{hex}</span></li>)}</ul>
                  <p className="v6-mono mt-7 text-[var(--ink-3)]">Typography</p>
                  <p className="mt-2 text-[44px] leading-none sm:text-[56px]" style={s.type.css}>{s.type.sample}</p><p className="mt-3 text-[13.5px] text-[var(--ink-2)]"><b className="font-semibold text-[var(--ink)]">{s.type.name}.</b> {s.type.note}.</p>
                </div>
              </div>

              {/* Moodboard */}
              <p className="v6-mono mt-12 text-[var(--ink-3)]">Reference moodboard · what was taken from each</p>
              <ul className="mt-4 grid grid-cols-[minmax(0,1fr)] gap-5 sm:grid-cols-3">{s.refs.map((r) => <li key={r.site} className="min-w-0"><a href={r.url} target="_blank" rel="noopener noreferrer" className="block overflow-hidden rounded-[14px] border border-[var(--rule)]"><img src={r.img} alt={`Screenshot of ${r.site} taken for reference`} loading="lazy" width={720} height={450} className="block aspect-[16/10] w-full object-cover object-top" /></a><p className="mt-3 text-[14.5px] font-semibold">{r.site} <a href={r.url} target="_blank" rel="noopener noreferrer" className="v6-mono ml-1 !text-[10.5px] !normal-case !tracking-normal text-[var(--violet)] underline underline-offset-4">{r.url.replace('https://', '')}</a></p><p className="mt-1 text-[13.5px] leading-relaxed text-[var(--ink-2)]">{r.took}</p></li>)}</ul>
            </div>
          </section>
        ); })}

      <section className="border-t border-[var(--ink)] bg-[var(--paper)]" aria-label="Full page and notes">
        <div className="mx-auto grid max-w-[1320px] grid-cols-[minmax(0,1fr)] gap-10 px-5 py-14 sm:px-8 lg:grid-cols-2 lg:py-20">
          <div><h2 className="v6-serif text-[34px] sm:text-[46px]">The improved full page</h2><p className="mt-4 max-w-[520px] text-[16.5px] leading-[1.6] text-[var(--ink-2)]">All 18 sections, each with its own layout, shown under Concept 01. Add <code className="rounded bg-white px-1.5 py-0.5 text-[14px]">?hero=2</code> to <code className="rounded bg-white px-1.5 py-0.5 text-[14px]">?hero=5</code> to see the same page under another hero.</p>
            <div className="mt-6 flex flex-wrap gap-2.5">{[1, 2, 3, 4, 5].map((h) => <a key={h} href={`/v6/site${h === 1 ? '' : `?hero=${h}`}`} className="v6-btn v6-btn-line !min-h-[44px] bg-white" data-testid={`v6-site-hero-${h}`}>Page with hero 0{h}</a>)}</div>
            <div className="mt-4 flex flex-wrap gap-2.5"><a href="/v6/videos/full-website-desktop-v6.mp4" className="v6-btn v6-btn-text">Full page video, desktop</a><a href="/v6/videos/full-website-mobile-v6.mp4" className="v6-btn v6-btn-text">Full page video, phone</a></div></div>
          <div className="text-[14.5px] leading-relaxed text-[var(--ink-2)]"><p className="v6-mono text-[var(--ink-3)]">Notes</p><ul className="mt-3 space-y-2.5 border-t border-[var(--ink)] pt-4">
            <li>References were inspected in a real browser. Nothing was copied: no code, images, recordings, logos or text.</li>
            <li>Dribbble, Saaspo, Lapa Ninja and Awwwards blocked automated access and were not inspected; no reference is claimed from them.</li>
            <li>The tower in Concept 03 is an original illustration, labelled as such. It is not a real project.</li>
            <li>All names, numbers and calls are demonstration data. Sample calls use licensed stock voices.</li>
            <li>Video and moodboard links work in the review package (deliverables/v6-preview-package.zip); they are not part of the website bundle.</li></ul></div>
        </div>
      </section>
    </div>
  );
}
