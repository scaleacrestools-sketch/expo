import { useState } from 'react';
import { LegalModal } from '../components/ui/LegalModal';
import { Hero01 } from './Hero01';
import { Hero02 } from './Hero02';
import { Hero03 } from './Hero03';
import { Hero04 } from './Hero04';
import { Hero05 } from './Hero05';
import { Funnel, HowItWorks, Performance, Problem, SiteNav, Trusted } from './site/partA';
import { Features, Omnichannel, Qualification, UseCases, VoiceAgents } from './site/partB';
import { Comparison, Faq, FinalCta, Integrations, MobileCRM, SiteFooter } from './site/partC';

const HEROES = { '1': Hero01, '2': Hero02, '3': Hero03, '4': Hero04, '5': Hero05 } as const;

/**
 * V6 improved landing page: all 18 sections, each with its own layout. Lives at /v6/site only.
 * The hero is Concept 01 by default; add ?hero=2 … ?hero=5 to see the page under another concept.
 */
export function Site() {
  const [legal, setLegal] = useState<'privacy' | 'terms' | null>(null);
  const pick = new URLSearchParams(window.location.search).get('hero') ?? '1';
  const Hero = HEROES[pick as keyof typeof HEROES] ?? Hero01;
  return (
    <div className="v6" id="top" data-testid="v6-site">
      <SiteNav />
      <div data-v6-section="hero"><Hero embedded /></div>
      <Trusted /><Problem /><Funnel /><Performance /><HowItWorks /><VoiceAgents /><Omnichannel /><Features /><UseCases /><Qualification /><Integrations /><MobileCRM /><Comparison /><Faq /><FinalCta />
      <SiteFooter onLegal={setLegal} />
      <LegalModal which={legal} onClose={() => setLegal(null)} />
    </div>
  );
}
