'use client';
import * as React from 'react';
import Link from 'next/link';
import { ArrowDown, ArrowUp, ExternalLink, Plus, RotateCcw, Save, Trash2 } from 'lucide-react';
import { Alert, Badge, Button, Card, CardBody, CardHeader, ConfirmDialog, Field, Input, PageHeader, PageSkeleton, Switch, Textarea, buttonClass, useToast } from '@/components/ui';
import { DEFAULT_SETTINGS } from '@/config/defaults';
import { useActor } from '@/hooks/use-session';
import { useDemo } from '@/services/mock/store';
import { saveCms } from '@/services/mock/actions-org';
import { Logo } from '@/components/layout/logo';
import type { Settings } from '@/types';

type Cms = Settings['cms'];
const validLogo = (u: string) => u === '' || /^https:\/\/[^\s"'<>]+$/i.test(u) || /^\/[^\s"'<>/][^\s"'<>]*$/.test(u);

export default function CmsPage() {
  const db = useDemo();
  const actor = useActor();
  const toast = useToast();
  const [draft, setDraft] = React.useState<Cms | null>(null);
  const [confirmReset, setConfirmReset] = React.useState(false);
  const saved = db?.settings.cms;
  React.useEffect(() => { if (saved && !draft) setDraft(structuredClone(saved)); }, [saved, draft]);
  if (!db || !draft || !saved) return <PageSkeleton />;

  const dirty = JSON.stringify(draft) !== JSON.stringify(saved);
  const set = <K extends keyof Cms>(k: K, v: Cms[K]) => setDraft({ ...draft, [k]: v });
  const move = <T,>(arr: T[], i: number, dir: -1 | 1) => { const next = [...arr]; const j = i + dir; if (j < 0 || j >= next.length) return arr; [next[i], next[j]] = [next[j], next[i]]; return next; };

  const problems: string[] = [];
  if (draft.heroTitle.trim().length < 8) problems.push('The hero headline is too short.');
  if (draft.heroBody.trim().length < 20) problems.push('The hero description is too short.');
  if (!draft.ctaPrimary.trim()) problems.push('The primary button label is required.');
  if (!validLogo(draft.logoUrl.trim())) problems.push('The logo must be an https:// URL or a path starting with / (a file in the public folder).');
  if (draft.faqs.some((f) => !f.q.trim() || !f.a.trim())) problems.push('Every FAQ needs a question and an answer.');
  if (draft.mentors.some((m) => !m.name.trim() || !m.title.trim())) problems.push('Every mentor profile needs a name and a title.');
  if (draft.outcomes.some((o) => !o.name.trim() || !o.summary.trim())) problems.push('Every student outcome needs a name and a summary.');
  const guarantee = /guarantee[ds]?\s+(placement|job|salary|package|hike)|100%\s+placement|assured\s+(job|placement|salary)/i;
  const risky = [draft.heroTitle, draft.heroBody, draft.ctaPrimary, ...draft.faqs.map((f) => f.a), ...draft.outcomes.map((o) => o.summary)].some((t) => guarantee.test(t));

  const save = () => {
    if (problems.length) { toast({ tone: 'error', title: 'Fix the highlighted issues first', description: problems[0] }); return; }
    const clean: Cms = { ...draft, heroEyebrow: draft.heroEyebrow.trim(), heroTitle: draft.heroTitle.trim(), heroBody: draft.heroBody.trim(), ctaPrimary: draft.ctaPrimary.trim(), ctaSecondary: draft.ctaSecondary.trim(), logoUrl: draft.logoUrl.trim(),
      faqs: draft.faqs.map((f) => ({ q: f.q.trim(), a: f.a.trim() })), mentors: draft.mentors.map((m) => ({ ...m, name: m.name.trim(), title: m.title.trim() })), outcomes: draft.outcomes.map((o) => ({ ...o, name: o.name.trim(), summary: o.summary.trim() })) };
    saveCms(clean, actor, `Hero, ${clean.faqs.length} FAQ(s), ${clean.mentors.filter((m) => m.verified).length} verified mentor(s), ${clean.outcomes.filter((o) => o.verified).length} verified outcome(s)`);
    setDraft(structuredClone(clean));
    toast({ tone: 'success', title: 'Website content saved', description: 'The landing page now shows the updated content.' });
  };

  return (
    <div>
      <PageHeader title="Website CMS" description="Edit the public landing page: hero copy, brand logo, FAQs and the verified mentor and outcome sections."
        actions={<>
          <Link href="/" target="_blank" className={buttonClass('outline', 'md')}><ExternalLink className="h-4 w-4" />Preview landing page</Link>
          <Button variant="outline" onClick={() => setConfirmReset(true)}><RotateCcw className="h-4 w-4" />Restore defaults</Button>
          <Button variant="primary" onClick={save} disabled={!dirty} data-testid="cms-save"><Save className="h-4 w-4" />{dirty ? 'Save changes' : 'Saved'}</Button>
        </>} />
      {dirty && <Alert tone="warning" className="mb-5">You have unsaved changes. The live landing page keeps the previous content until you save.</Alert>}
      {problems.length > 0 && dirty && <Alert tone="error" className="mb-5" title="Before you can save"><ul className="list-disc pl-4">{problems.map((p) => <li key={p}>{p}</li>)}</ul></Alert>}
      {risky && <Alert tone="warning" className="mb-5" title="Check this wording">The copy appears to promise a placement, job or salary. Finsckool offers placement assistance and must not publish guarantees.</Alert>}

      <div className="grid gap-5 xl:grid-cols-[1.4fr_1fr]">
        <div className="space-y-5">
          <Card>
            <CardHeader title="Hero section" description="The first screen visitors see." />
            <CardBody className="grid gap-4 sm:grid-cols-2">
              <Field label="Eyebrow label" htmlFor="cms-eyebrow"><Input id="cms-eyebrow" value={draft.heroEyebrow} maxLength={60} onChange={(e) => set('heroEyebrow', e.target.value)} /></Field>
              <Field label="Headline" required htmlFor="cms-title"><Input id="cms-title" value={draft.heroTitle} maxLength={90} onChange={(e) => set('heroTitle', e.target.value)} /></Field>
              <Field label="Description" required htmlFor="cms-body" className="sm:col-span-2"><Textarea id="cms-body" rows={3} value={draft.heroBody} maxLength={400} onChange={(e) => set('heroBody', e.target.value)} /></Field>
              <Field label="Primary button" required htmlFor="cms-cta1" hint="The fee shown here is text only. Change the actual fee in Settings."><Input id="cms-cta1" value={draft.ctaPrimary} maxLength={50} onChange={(e) => set('ctaPrimary', e.target.value)} /></Field>
              <Field label="Secondary button" htmlFor="cms-cta2"><Input id="cms-cta2" value={draft.ctaSecondary} maxLength={50} onChange={(e) => set('ctaSecondary', e.target.value)} /></Field>
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Frequently asked questions" description={`${draft.faqs.length} question(s). Shown in this order.`}
              action={<Button variant="outline" size="sm" onClick={() => set('faqs', [...draft.faqs, { q: '', a: '' }])}><Plus className="h-3.5 w-3.5" />Add FAQ</Button>} />
            <CardBody className="space-y-3">
              {draft.faqs.length === 0 && <p className="text-[13px] text-ink-500">No FAQs. The FAQ section is hidden when this list is empty.</p>}
              {draft.faqs.map((f, i) => (
                <div key={i} className="rounded-lg border border-line p-3">
                  <div className="flex items-start gap-2">
                    <span className="tabular mt-2 w-6 shrink-0 text-center text-xs font-semibold text-ink-400">{i + 1}</span>
                    <div className="min-w-0 flex-1 space-y-2">
                      <Input aria-label={`Question ${i + 1}`} placeholder="Question" value={f.q} maxLength={160} invalid={!f.q.trim()} onChange={(e) => set('faqs', draft.faqs.map((x, j) => (j === i ? { ...x, q: e.target.value } : x)))} />
                      <Textarea aria-label={`Answer ${i + 1}`} placeholder="Answer" rows={2} value={f.a} maxLength={700} invalid={!f.a.trim()} onChange={(e) => set('faqs', draft.faqs.map((x, j) => (j === i ? { ...x, a: e.target.value } : x)))} />
                    </div>
                    <div className="flex shrink-0 flex-col gap-1">
                      <Button variant="ghost" size="sm" aria-label="Move up" disabled={i === 0} onClick={() => set('faqs', move(draft.faqs, i, -1))}><ArrowUp className="h-3.5 w-3.5" /></Button>
                      <Button variant="ghost" size="sm" aria-label="Move down" disabled={i === draft.faqs.length - 1} onClick={() => set('faqs', move(draft.faqs, i, 1))}><ArrowDown className="h-3.5 w-3.5" /></Button>
                      <Button variant="ghost" size="sm" aria-label="Remove FAQ" onClick={() => set('faqs', draft.faqs.filter((_, j) => j !== i))}><Trash2 className="h-3.5 w-3.5 text-danger" /></Button>
                    </div>
                  </div>
                </div>
              ))}
            </CardBody>
          </Card>
        </div>

        <div className="space-y-5">
          <Card>
            <CardHeader title="Brand logo" description="Shown in the site header." />
            <CardBody className="space-y-4">
              <div className="flex items-center justify-between gap-3 rounded-lg border border-line bg-surface/60 p-4"><Logo href="#" logoUrl={validLogo(draft.logoUrl.trim()) && draft.logoUrl.trim() ? draft.logoUrl.trim() : undefined} />{!draft.logoUrl.trim() && <Badge tone="amber">Placeholder wordmark</Badge>}</div>
              <Field label="Official logo URL" htmlFor="cms-logo" hint="Leave blank to keep the placeholder wordmark. Use an https:// address or a file path such as /logo.svg." error={validLogo(draft.logoUrl.trim()) ? undefined : 'Enter an https:// URL or a path starting with /'}>
                <Input id="cms-logo" placeholder="https://" value={draft.logoUrl} invalid={!validLogo(draft.logoUrl.trim())} onChange={(e) => set('logoUrl', e.target.value)} />
              </Field>
              <p className="text-xs leading-relaxed text-ink-400">The official Finsckool logo was not available when this preview was built, so a typographic placeholder is used until a logo is set here.</p>
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Mentor and faculty profiles" description="Only verified profiles appear on the website."
              action={<Button variant="outline" size="sm" onClick={() => set('mentors', [...draft.mentors, { name: '', title: '', verified: false }])}><Plus className="h-3.5 w-3.5" />Add</Button>} />
            <CardBody className="space-y-3">
              {draft.mentors.length === 0 && <p className="text-[13px] text-ink-500">No profiles added. The section stays hidden on the live site.</p>}
              {draft.mentors.map((m, i) => (
                <div key={i} className="space-y-2 rounded-lg border border-line p-3">
                  <Input aria-label="Mentor name" placeholder="Full name" value={m.name} maxLength={80} invalid={!m.name.trim()} onChange={(e) => set('mentors', draft.mentors.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)))} />
                  <Input aria-label="Mentor title" placeholder="Role and verifiable credential" value={m.title} maxLength={140} invalid={!m.title.trim()} onChange={(e) => set('mentors', draft.mentors.map((x, j) => (j === i ? { ...x, title: e.target.value } : x)))} />
                  <div className="flex items-center justify-between gap-2"><Switch checked={m.verified} onChange={(v) => set('mentors', draft.mentors.map((x, j) => (j === i ? { ...x, verified: v } : x)))} label="Verified, with written consent on file" /><Button variant="ghost" size="sm" aria-label="Remove profile" onClick={() => set('mentors', draft.mentors.filter((_, j) => j !== i))}><Trash2 className="h-3.5 w-3.5 text-danger" /></Button></div>
                </div>
              ))}
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Student outcomes" description="Only verified outcomes appear on the website."
              action={<Button variant="outline" size="sm" onClick={() => set('outcomes', [...draft.outcomes, { name: '', summary: '', verified: false }])}><Plus className="h-3.5 w-3.5" />Add</Button>} />
            <CardBody className="space-y-3">
              {draft.outcomes.length === 0 && <p className="text-[13px] text-ink-500">No outcomes added. The section stays hidden on the live site.</p>}
              {draft.outcomes.map((o, i) => (
                <div key={i} className="space-y-2 rounded-lg border border-line p-3">
                  <Input aria-label="Student name" placeholder="Student name" value={o.name} maxLength={80} invalid={!o.name.trim()} onChange={(e) => set('outcomes', draft.outcomes.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)))} />
                  <Textarea aria-label="Outcome summary" placeholder="Factual summary of the outcome" rows={2} value={o.summary} maxLength={300} invalid={!o.summary.trim()} onChange={(e) => set('outcomes', draft.outcomes.map((x, j) => (j === i ? { ...x, summary: e.target.value } : x)))} />
                  <div className="flex items-center justify-between gap-2"><Switch checked={o.verified} onChange={(v) => set('outcomes', draft.outcomes.map((x, j) => (j === i ? { ...x, verified: v } : x)))} label="Verified, with evidence and consent on file" /><Button variant="ghost" size="sm" aria-label="Remove outcome" onClick={() => set('outcomes', draft.outcomes.filter((_, j) => j !== i))}><Trash2 className="h-3.5 w-3.5 text-danger" /></Button></div>
                </div>
              ))}
              <p className="text-xs leading-relaxed text-ink-400">Publish only outcomes you can evidence. Unverified testimonials must never be shown as real.</p>
            </CardBody>
          </Card>
        </div>
      </div>

      <ConfirmDialog open={confirmReset} onClose={() => setConfirmReset(false)} title="Restore default content?" description="The editor is filled with the original landing page content. Nothing changes on the website until you save." confirmLabel="Restore defaults"
        onConfirm={() => setDraft(structuredClone(DEFAULT_SETTINGS.cms))} />
    </div>
  );
}
