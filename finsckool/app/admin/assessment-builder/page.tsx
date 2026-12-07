'use client';
import * as React from 'react';
import Link from 'next/link';
import { ArrowLeft, Eye, Plus, Shuffle, Trash2 } from 'lucide-react';
import type { Blueprint, Difficulty, Question, Settings } from '@/types';
import { Alert, Button, ConfirmDialog, DemoBadge, Field, Input, PageSkeleton, Section, Segmented, Select, Switch, Textarea, useToast } from '@/components/ui';
import { useActor } from '@/hooks/use-session';
import { allocate, eligible, generatePaper } from '@/features/assessments/engine';
import { DIFF_LABEL, useQuestionBank } from '@/features/questions/use-question-bank';
import { BLUEPRINT_SUBJECTS } from '@/config/app';
import { DEFAULT_BLUEPRINTS, DEFAULT_SETTINGS } from '@/config/defaults';
import { saveAssessmentConfig, setAssessmentStatus, type SecurityRules } from '@/services/mock/actions-content';
import { ASSESSMENT_STATUS, AssessmentStatusText, CandidatePreview } from '@/components/admin/content/assessment-shared';
import { cn } from '@/lib/utils';

const DIFFS: Difficulty[] = ['BEGINNER', 'INTERMEDIATE', 'ADVANCED'];
const DIFF_BAR = { BEGINNER: 'bg-ink-300', INTERMEDIATE: 'bg-ink-500', ADVANCED: 'bg-ink-900' } as const;
// The examination paper is generated on the server from the seeded bank, so blueprints can only use its subjects.
const SERVER_SUBJECTS = BLUEPRINT_SUBJECTS.map((s) => s.subject);
type A = Settings['assessment'];
const num = (v: string) => (v.trim() === '' ? NaN : Number(v));
const pickSecurity = (p: Settings['proctoring']): SecurityRules => ({ requireWebcam: p.requireWebcam, requireMic: p.requireMic, requireFullscreen: p.requireFullscreen, warnAfter: p.warnAfter, flagAfter: p.flagAfter });

const SECTIONS = [
  ['details', 'Details'], ['structure', 'Questions and marks'], ['timing', 'Duration and validity'], ['subjects', 'Subject distribution'], ['difficulty', 'Difficulty distribution'],
  ['paper', 'Paper preview'], ['eligibility', 'Eligibility and attempts'], ['security', 'Security rules'], ['randomisation', 'Randomisation'], ['results', 'Result publishing'], ['categories', 'Score categories'],
] as const;
type SectionId = (typeof SECTIONS)[number][0];

function validate(a: A, bps: Blueprint[], sec: SecurityRules) {
  const e: Record<string, string> = {};
  const int = (n: number) => Number.isInteger(n);
  if (a.name.trim().length < 3) e.name = 'Enter an assessment name.';
  if (a.description.length > 400) e.description = 'Keep the description under 400 characters.';
  if (!int(a.totalQuestions) || a.totalQuestions < 1 || a.totalQuestions > 100) e.totalQuestions = 'Enter a whole number from 1 to 100.';
  if (!(a.marksPerQuestion > 0) || a.marksPerQuestion > 10) e.marksPerQuestion = 'Enter a value above 0 and up to 10.';
  if (!int(a.durationMinutes) || a.durationMinutes < 1 || a.durationMinutes > 240) e.durationMinutes = 'Enter 1 to 240 minutes.';
  if (!(a.negativeMarking >= 0) || a.negativeMarking > 2) e.negativeMarking = 'Enter 0 (disabled) up to 2 marks.';
  else if (a.negativeMarking > a.marksPerQuestion) e.negativeMarking = 'Cannot exceed the marks per question.';
  if (!int(a.maxAttempts) || a.maxAttempts < 1 || a.maxAttempts > 5) e.maxAttempts = 'Enter 1 to 5 attempts.';
  if (!int(a.accessHours) || a.accessHours < 1 || a.accessHours > 168) e.accessHours = 'Enter 1 to 168 hours.';
  if (a.eligibility.trim().length < 3) e.eligibility = 'Describe who can take the assessment.';
  if (!int(sec.warnAfter) || sec.warnAfter < 1 || sec.warnAfter > 10) e.warnAfter = 'Enter 1 to 10.';
  if (!int(sec.flagAfter) || sec.flagAfter < 1 || sec.flagAfter > 20) e.flagAfter = 'Enter 1 to 20.';
  else if (sec.flagAfter < sec.warnAfter) e.flagAfter = 'Must be at least the warning threshold.';
  a.categories.forEach((c, i) => {
    if (c.label.trim().length < 3) e[`cat_${i}_label`] = 'Enter a label.';
    if (!(c.min >= 0 && c.min <= 100)) e[`cat_${i}_min`] = 'Enter 0 to 100.';
    if (i > 0 && !(c.min < a.categories[i - 1].min)) e[`cat_${i}_min`] = 'Must be lower than the category above.';
  });
  if (a.categories.length && a.categories[a.categories.length - 1].min !== 0) e.cat_last = 'The lowest category must start at 0% so every score falls into a category.';
  for (const b of bps) {
    const total = b.subjects.reduce((s, x) => s + (Number.isFinite(x.count) ? x.count : 0), 0);
    if (total !== a.totalQuestions) e[`bp_${b.id}_subjects`] = `${b.name}: subject counts add up to ${total}. They must equal the total of ${Number.isFinite(a.totalQuestions) ? a.totalQuestions : '?'} questions.`;
    if (b.subjects.some((s) => !Number.isInteger(s.count) || s.count < 0 || s.count > 60)) e[`bp_${b.id}_subjects`] = `${b.name}: each subject needs a whole number of questions from 0 to 60.`;
    if (new Set(b.subjects.map((s) => s.subject)).size !== b.subjects.length) e[`bp_${b.id}_subjects`] = `${b.name}: each subject can appear only once.`;
    const d = DIFFS.reduce((s, k) => s + (Number.isFinite(b.difficulty[k]) ? b.difficulty[k] : 0), 0);
    if (d !== 100 || DIFFS.some((k) => !(b.difficulty[k] >= 0))) e[`bp_${b.id}_difficulty`] = `${b.name}: difficulty mix adds up to ${d}%. It must total 100%.`;
  }
  return e;
}
const sectionOf = (k: string): SectionId =>
  k === 'name' || k === 'description' ? 'details' : ['totalQuestions', 'marksPerQuestion', 'negativeMarking'].includes(k) ? 'structure' : ['durationMinutes', 'accessHours'].includes(k) ? 'timing'
    : k.endsWith('_subjects') ? 'subjects' : k.endsWith('_difficulty') ? 'difficulty' : ['eligibility', 'maxAttempts'].includes(k) ? 'eligibility' : ['warnAfter', 'flagAfter'].includes(k) ? 'security' : 'categories';

function NumField({ id, label, value, onChange, error, hint, step = 1, suffix }: { id: string; label: string; value: number; onChange: (n: number) => void; error?: string; hint?: string; step?: number; suffix?: string }) {
  return (
    <Field label={label} htmlFor={id} error={error} hint={hint} required>
      <div className="relative">
        <Input id={id} type="number" inputMode="decimal" step={step} min={0} value={Number.isFinite(value) ? value : ''} invalid={!!error} onChange={(e) => onChange(num(e.target.value))} className={cn('tabular', suffix && 'pr-16')} />
        {suffix && <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[12px] text-ink-400">{suffix}</span>}
      </div>
    </Field>
  );
}
function ToggleRow({ title, note, checked, onChange, fixed }: { title: string; note: string; checked?: boolean; onChange?: (v: boolean) => void; fixed?: string }) {
  return (
    <div className="flex items-center justify-between gap-6 py-3 first:pt-0 last:pb-0">
      <div className="min-w-0"><p className="text-[13.5px] font-medium text-ink-900">{title}</p><p className="mt-0.5 text-[12.5px] leading-snug text-ink-500">{note}</p></div>
      {fixed ? <span className="shrink-0 text-[12.5px] text-ink-500">{fixed}</span> : <Switch label={title} checked={!!checked} onChange={onChange!} />}
    </div>
  );
}
const Tally = ({ ok, children }: { ok: boolean; children: React.ReactNode }) => <span className={cn('tabular text-[12.5px] font-medium', ok ? 'text-ink-500' : 'text-danger')}>{children}</span>;

export default function AssessmentBuilderPage() {
  const { db, loaded, error: bankError } = useQuestionBank();
  const actor = useActor();
  const toast = useToast();
  const [form, setForm] = React.useState<A | null>(null);
  const [bps, setBps] = React.useState<Blueprint[] | null>(null);
  const [sec, setSec] = React.useState<SecurityRules | null>(null);
  const [audience, setAudience] = React.useState<Blueprint['audience']>('FRESHER');
  const [showErrors, setShowErrors] = React.useState(false);
  const [preview, setPreview] = React.useState(false);
  const [confirm, setConfirm] = React.useState<'publish' | 'archive' | null>(null);
  const [seed, setSeed] = React.useState(20261207);
  const [activeSection, setActiveSection] = React.useState<SectionId>('details');

  React.useEffect(() => {
    if (db && !form) { setForm(structuredClone(db.settings.assessment)); setBps(structuredClone(db.blueprints)); setSec(pickSecurity(db.settings.proctoring)); }
  }, [db, form]);
  React.useEffect(() => {
    if (!form) return;
    const els = SECTIONS.map(([id]) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver((entries) => { const top = entries.filter((x) => x.isIntersecting).sort((x, y) => x.boundingClientRect.top - y.boundingClientRect.top)[0]; if (top) setActiveSection(top.target.id as SectionId); }, { rootMargin: '-80px 0px -60% 0px' });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [!!form]); // eslint-disable-line react-hooks/exhaustive-deps

  const bank: Question[] | null = db && loaded ? db.questions : null;
  const bp = bps?.find((b) => b.audience === audience) ?? bps?.[0];
  const bpValid = !!bp && !!form && (() => { const e = validate(form, [bp], sec ?? pickSecurity(DEFAULT_SETTINGS.proctoring)); return !e[`bp_${bp.id}_subjects`] && !e[`bp_${bp.id}_difficulty`]; })();
  const sample = React.useMemo(() => {
    if (!bank || !bp || !bpValid) return null;
    try {
      const byId = new Map(bank.map((q) => [q.id, q]));
      return { paper: generatePaper(bank, bp, seed).map((p) => byId.get(p.qid)!), error: '' };
    } catch (err) { return { paper: [] as Question[], error: err instanceof Error ? err.message : 'Paper could not be generated.' }; }
  }, [bank, bp, seed, bpValid]);

  if (!db || !form || !bps || !sec || !bp) return <PageSkeleton />;

  const a: A = { ...form, totalMarks: Number.isFinite(form.totalQuestions * form.marksPerQuestion) ? Math.round(form.totalQuestions * form.marksPerQuestion * 100) / 100 : NaN };
  const errors = validate(a, bps, sec);
  const errorKeys = Object.keys(errors);
  const errorCount = errorKeys.length;
  const dirty = JSON.stringify(a) !== JSON.stringify(db.settings.assessment) || JSON.stringify(bps) !== JSON.stringify(db.blueprints) || JSON.stringify(sec) !== JSON.stringify(pickSecurity(db.settings.proctoring));
  const set = <K extends keyof A>(k: K, v: A[K]) => setForm((f) => ({ ...f!, [k]: v }));
  const show = (k: string) => (showErrors || dirty ? errors[k] : undefined);
  const sectionErr = new Set(errorKeys.map(sectionOf));
  const live = db.attempts.filter((t) => t.status === 'IN_PROGRESS').length;
  const status = db.settings.assessment.status;
  const setBp = (nb: Blueprint) => setBps(bps.map((b) => (b.id === nb.id ? nb : b)));

  const persist = () => {
    setShowErrors(true);
    if (errorCount) {
      toast({ tone: 'error', title: 'Not saved', description: `Fix ${errorCount} validation ${errorCount === 1 ? 'issue' : 'issues'} first.` });
      document.getElementById(sectionOf(errorKeys[0]))?.scrollIntoView({ behavior: 'smooth' });
      return false;
    }
    if (!dirty) return true;
    const prev = db.settings.assessment;
    const changes: string[] = [];
    (['name', 'description', 'totalQuestions', 'marksPerQuestion', 'durationMinutes', 'negativeMarking', 'maxAttempts', 'accessHours', 'eligibility', 'randomise', 'resultPublishing', 'calculatorAllowed', 'discloseAnswers'] as const).forEach((k) => { if (prev[k] !== a[k]) changes.push(k === 'description' ? 'description updated' : `${k}: ${String(prev[k])} to ${String(a[k])}`); });
    if (JSON.stringify(prev.categories) !== JSON.stringify(a.categories)) changes.push('score categories updated');
    if (JSON.stringify(bps) !== JSON.stringify(db.blueprints)) changes.push('blueprints updated');
    if (JSON.stringify(sec) !== JSON.stringify(pickSecurity(db.settings.proctoring))) changes.push('security rules updated');
    saveAssessmentConfig({ ...a, status }, bps, actor, changes.join('; ') || 'No changes', sec);
    setForm(structuredClone({ ...a, status }));
    return true;
  };
  const save = () => { if (persist()) toast({ tone: 'success', title: status === 'PUBLISHED' ? 'Changes saved' : 'Draft saved', description: 'New attempts use these settings. Attempts already started are not affected.' }); };
  const publish = () => { if (!persist()) return; setAssessmentStatus('PUBLISHED', actor); setForm((f) => ({ ...f!, status: 'PUBLISHED' })); toast({ tone: 'success', title: 'Assessment published', description: 'It is now offered to candidates with a verified payment.' }); };
  const archive = () => { setAssessmentStatus('ARCHIVED', actor); setForm((f) => ({ ...f!, status: 'ARCHIVED' })); toast({ tone: 'success', title: 'Assessment archived', description: 'It is closed to new attempts.' }); };
  const discard = () => { setForm(structuredClone(db.settings.assessment)); setBps(structuredClone(db.blueprints)); setSec(pickSecurity(db.settings.proctoring)); setShowErrors(false); };
  const restoreDefaults = () => { setForm({ ...structuredClone(DEFAULT_SETTINGS.assessment), status, publishedAt: db.settings.assessment.publishedAt }); setBps(structuredClone(DEFAULT_BLUEPRINTS)); setSec(pickSecurity(DEFAULT_SETTINGS.proctoring)); };

  // Blueprint derived figures
  const weights = DIFFS.map((d) => bp.difficulty[d]);
  const subjTotal = bp.subjects.reduce((s, x) => s + (Number.isFinite(x.count) ? x.count : 0), 0);
  const diffTotal = DIFFS.reduce((s, k) => s + (Number.isFinite(bp.difficulty[k]) ? bp.difficulty[k] : 0), 0);
  const unused = SERVER_SUBJECTS.filter((s) => !bp.subjects.some((x) => x.subject === s));
  const pool = bank ? eligible(bank, bp.audience) : null;
  const rows = bp.subjects.map((s) => {
    const count = Number.isInteger(s.count) && s.count >= 0 ? s.count : 0;
    const quota = allocate(count, weights);
    const avail = DIFFS.map((d) => (pool ? pool.filter((q) => q.subject === s.subject && q.difficulty === d).length : null));
    const availTotal = pool ? pool.filter((q) => q.subject === s.subject).length : null;
    return { ...s, count, quota, avail, availTotal };
  });
  const colTotals = DIFFS.map((_, i) => rows.reduce((x, r) => x + r.quota[i], 0));
  const audiencePicker = bps.length > 1 && <Segmented size="sm" label="Blueprint" value={audience} onChange={setAudience} options={bps.map((b) => ({ value: b.audience, label: b.name }))} />;

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div className="min-w-0">
          <Link href="/admin/assessments" className="inline-flex items-center gap-1 text-[12.5px] text-ink-500 hover:text-ink-900"><ArrowLeft className="h-3.5 w-3.5" />Assessments</Link>
          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
            <h1 className="text-[22px] font-semibold leading-7 text-ink-900">Assessment builder</h1>
            <AssessmentStatusText status={status} />
            {dirty && <span className="text-[12.5px] text-ink-500" data-testid="unsaved">Unsaved changes</span>}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="ghost" onClick={() => setPreview(true)} data-testid="candidate-preview-open"><Eye className="h-4 w-4" />Candidate preview</Button>
          {dirty && <Button variant="ghost" onClick={discard}>Discard</Button>}
          {status !== 'ARCHIVED' && <Button variant="outline" onClick={() => setConfirm('archive')} data-testid="archive-assessment">Archive</Button>}
          {status === 'PUBLISHED'
            ? <Button variant="primary" onClick={save} disabled={!dirty} data-testid="save-config">Save changes</Button>
            : <><Button variant="outline" onClick={save} disabled={!dirty} data-testid="save-config">Save draft</Button><Button variant="primary" onClick={() => setConfirm('publish')} data-testid="publish-assessment">Publish</Button></>}
        </div>
      </div>

      <div className="mb-5 flex flex-wrap items-center gap-x-6 gap-y-1 rounded-md border border-line bg-white px-4 py-2.5 text-[13px]">
        <span className="tabular"><span className="text-ink-500">Questions</span> <span className="font-medium text-ink-900">{Number.isFinite(a.totalQuestions) ? a.totalQuestions : '?'}</span></span>
        <span className="tabular"><span className="text-ink-500">Marks</span> <span className="font-medium text-ink-900">{Number.isFinite(a.totalMarks) ? a.totalMarks : '?'}</span></span>
        <span className="tabular"><span className="text-ink-500">Duration</span> <span className="font-medium text-ink-900">{Number.isFinite(a.durationMinutes) ? a.durationMinutes : '?'} min</span></span>
        <span className="tabular"><span className="text-ink-500">Validity</span> <span className="font-medium text-ink-900">{Number.isFinite(a.accessHours) ? a.accessHours : '?'} h</span></span>
        <span className="tabular"><span className="text-ink-500">Attempts in progress</span> <span className="font-medium text-ink-900">{live}</span></span>
        <span className="ml-auto text-[12.5px] text-ink-500" data-testid="snapshot-notice">Edits apply to new attempts only. Started and completed attempts keep the paper snapshot they were issued.</span>
      </div>

      {bankError && <Alert tone="warning" className="mb-4" title="Question bank not loaded">{bankError} Availability figures and the sample paper are hidden.</Alert>}
      {(showErrors || dirty) && errorCount > 0 && <Alert tone="error" className="mb-4" title={`${errorCount} validation ${errorCount === 1 ? 'issue' : 'issues'} to fix before saving`}>{Object.values(errors).slice(0, 3).join(' ')}</Alert>}
      {status === 'ARCHIVED' && <Alert tone="warning" className="mb-4" title="This assessment is archived">It is closed to new attempts. Publish it again to reopen it.</Alert>}

      <div className="grid gap-6 lg:grid-cols-[188px_minmax(0,1fr)]">
        <nav aria-label="Builder sections" className="hidden lg:block">
          <ul className="sticky top-[76px] space-y-px border-l border-line">
            {SECTIONS.map(([id, label]) => (
              <li key={id}><a href={`#${id}`} className={cn('-ml-px flex items-center justify-between gap-2 border-l-2 py-1.5 pl-3 pr-1 text-[13px]', activeSection === id ? 'border-brand font-medium text-ink-900' : 'border-transparent text-ink-500 hover:text-ink-900')}>
                {label}{sectionErr.has(id) && (showErrors || dirty) && <span className="h-1.5 w-1.5 rounded-full bg-danger" aria-label="has errors" />}
              </a></li>
            ))}
            <li className="pt-3 pl-3"><button onClick={restoreDefaults} className="text-left text-[12.5px] text-ink-500 underline-offset-2 hover:text-ink-900 hover:underline">Load default configuration</button></li>
          </ul>
        </nav>

        <div className="min-w-0 space-y-5 [&_[id]]:scroll-mt-32">
          <Section title="Details">
            <div id="details" className="grid gap-4">
              <Field label="Assessment name" htmlFor="a-name" error={show('name')} required><Input id="a-name" value={a.name} maxLength={80} invalid={!!show('name')} onChange={(e) => set('name', e.target.value)} /></Field>
              <Field label="Description" htmlFor="a-desc" error={show('description')} hint="Shown to candidates on the instructions page."><Textarea id="a-desc" rows={2} value={a.description} maxLength={420} invalid={!!show('description')} onChange={(e) => set('description', e.target.value)} /></Field>
            </div>
          </Section>

          <Section title="Questions and marks" description="Total marks are derived from the number of questions and the marks per question.">
            <div id="structure" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <NumField id="a-total" label="Total questions" value={a.totalQuestions} onChange={(n) => set('totalQuestions', n)} error={show('totalQuestions')} />
              <NumField id="a-mpq" label="Marks per question" value={a.marksPerQuestion} step={0.5} onChange={(n) => set('marksPerQuestion', n)} error={show('marksPerQuestion')} />
              <Field label="Total marks" htmlFor="a-marks" hint="Calculated."><Input id="a-marks" value={Number.isFinite(a.totalMarks) ? a.totalMarks : ''} readOnly disabled className="tabular" /></Field>
              <NumField id="a-neg" label="Negative marking" value={a.negativeMarking} step={0.25} suffix="marks" onChange={(n) => set('negativeMarking', n)} error={show('negativeMarking')} hint="Per wrong answer. 0 disables it." />
            </div>
          </Section>

          <Section title="Duration and validity" description="Access opens when payment is verified. A candidate who starts before expiry gets the full duration.">
            <div id="timing" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <NumField id="a-dur" label="Duration" value={a.durationMinutes} suffix="minutes" onChange={(n) => set('durationMinutes', n)} error={show('durationMinutes')} />
              <NumField id="a-access" label="Access validity" value={a.accessHours} suffix="hours" onChange={(n) => set('accessHours', n)} error={show('accessHours')} />
            </div>
          </Section>

          <Section title="Subject distribution" description="Number of questions drawn from each subject, per candidate type." actions={<>{audiencePicker}<Tally ok={subjTotal === a.totalQuestions}>{subjTotal} of {Number.isFinite(a.totalQuestions) ? a.totalQuestions : '?'}</Tally></>} flush>
            <div id="subjects">
              <table className="w-full border-collapse">
                <thead><tr className="border-b border-line"><th className="th">Subject</th><th className="th w-28 text-right">Questions</th><th className="th w-24 text-right">Marks</th><th className="th w-24 text-right">In bank</th><th className="th w-12" /></tr></thead>
                <tbody className="divide-y divide-line">
                  {bp.subjects.map((s, i) => { const r = rows[i]; return (
                    <tr key={s.subject}>
                      <td className="td"><label htmlFor={`${bp.id}-s-${i}`} className="text-ink-900">{s.subject}</label></td>
                      <td className="td py-1.5 text-right"><Input id={`${bp.id}-s-${i}`} type="number" min={0} step={1} value={Number.isFinite(s.count) ? s.count : ''} className="tabular ml-auto h-8 w-20 text-right"
                        onChange={(e) => setBp({ ...bp, subjects: bp.subjects.map((x, j) => (j === i ? { ...x, count: num(e.target.value) } : x)) })} /></td>
                      <td className="td tabular text-right text-ink-500">{Number.isFinite(r.count * a.marksPerQuestion) ? r.count * a.marksPerQuestion : '?'}</td>
                      <td className={cn('td tabular text-right', r.availTotal != null && r.availTotal < r.count ? 'font-medium text-danger' : 'text-ink-500')}>{r.availTotal ?? '…'}</td>
                      <td className="td py-1 text-right"><button aria-label={`Remove ${s.subject}`} disabled={bp.subjects.length <= 1} onClick={() => setBp({ ...bp, subjects: bp.subjects.filter((_, j) => j !== i) })} className="rounded p-1.5 text-ink-400 hover:bg-surface-2 hover:text-danger disabled:opacity-30"><Trash2 className="h-3.5 w-3.5" /></button></td>
                    </tr>
                  ); })}
                </tbody>
              </table>
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-2.5">
                {unused.length > 0 ? (
                  <div className="flex items-center gap-2"><Plus className="h-4 w-4 text-ink-400" aria-hidden />
                    <Select aria-label="Add a subject" value="" onChange={(e) => e.target.value && setBp({ ...bp, subjects: [...bp.subjects, { subject: e.target.value, count: 0 }] })} className="field-sm w-60 text-[13px]">
                      <option value="">Add a subject</option>{unused.map((s) => <option key={s} value={s}>{s}</option>)}
                    </Select></div>
                ) : <span className="text-[12.5px] text-ink-500">All available subjects are in this blueprint.</span>}
                {errors[`bp_${bp.id}_subjects`] && <p role="alert" className="text-[12.5px] text-danger">{errors[`bp_${bp.id}_subjects`]}</p>}
              </div>
            </div>
          </Section>

          <Section title="Difficulty distribution" description="Applied inside every subject using largest-remainder rounding." actions={<>{audiencePicker}<Tally ok={diffTotal === 100}>{diffTotal}% of 100%</Tally></>}>
            <div id="difficulty">
              <div className="grid gap-4 sm:grid-cols-3">
                {DIFFS.map((d) => <NumField key={d} id={`${bp.id}-d-${d}`} label={DIFF_LABEL[d]} suffix="%" value={bp.difficulty[d]} onChange={(n) => setBp({ ...bp, difficulty: { ...bp.difficulty, [d]: n } })} />)}
              </div>
              <div className="mt-4 flex h-2 overflow-hidden rounded-sm bg-surface-2" aria-hidden>{DIFFS.map((d) => <div key={d} className={DIFF_BAR[d]} style={{ width: `${Math.max(0, bp.difficulty[d] || 0)}%` }} />)}</div>
              <div className="mt-2 flex flex-wrap gap-4 text-[12px] text-ink-500">{DIFFS.map((d) => <span key={d} className="flex items-center gap-1.5"><span className={cn('h-2 w-2 rounded-sm', DIFF_BAR[d])} />{DIFF_LABEL[d]}</span>)}</div>
              {errors[`bp_${bp.id}_difficulty`] && <p role="alert" className="mt-2 text-[12.5px] text-danger">{errors[`bp_${bp.id}_difficulty`]}</p>}
            </div>
          </Section>

          <Section title="Paper preview" description="How one candidate paper is composed. Figures in brackets are approved, published questions available in the bank." actions={audiencePicker} flush>
            <div id="paper" className="grid xl:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] xl:divide-x xl:divide-line">
              <div className="min-w-0">
                <div className="scroll-thin overflow-x-auto">
                  <table className="w-full min-w-[440px] border-collapse" data-testid="allocation-preview">
                    <thead><tr className="border-b border-line"><th className="th">Subject</th>{DIFFS.map((d) => <th key={d} className="th text-right">{DIFF_LABEL[d]}</th>)}<th className="th text-right">Total</th></tr></thead>
                    <tbody className="divide-y divide-line">
                      {rows.map((r) => (
                        <tr key={r.subject}>
                          <td className="td text-ink-900">{r.subject}</td>
                          {DIFFS.map((d, i) => { const short = r.avail[i] != null && r.avail[i]! < r.quota[i]; return <td key={d} className="td tabular text-right">{r.quota[i]}{r.avail[i] != null && <span className={cn('ml-1 text-[11.5px]', short ? 'font-medium text-warning' : 'text-ink-400')}>({r.avail[i]})</span>}</td>; })}
                          <td className="td tabular text-right font-medium text-ink-900">{r.count}{r.availTotal != null && <span className={cn('ml-1 text-[11.5px] font-normal', r.availTotal < r.count ? 'font-medium text-danger' : 'text-ink-400')}>({r.availTotal})</span>}</td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot><tr className="border-t border-line bg-surface"><td className="td font-medium text-ink-900">Paper total</td>{colTotals.map((c, i) => <td key={i} className="td tabular text-right font-medium text-ink-900">{c}</td>)}<td className="td tabular text-right font-semibold text-ink-900">{subjTotal}</td></tr></tfoot>
                  </table>
                </div>
                {rows.some((r) => r.avail.some((x, i) => x != null && x < r.quota[i]) && (r.availTotal ?? 0) >= r.count) && <p className="border-t border-line px-4 py-2 text-[12.5px] text-ink-500">Where a difficulty band is short, the engine back-fills from the same subject so the subject quota still holds.</p>}
                {rows.some((r) => r.availTotal != null && r.availTotal < r.count) && <p role="alert" className="border-t border-line px-4 py-2 text-[12.5px] text-danger">The bank has too few published questions for at least one subject. A paper cannot be generated with this blueprint.</p>}
              </div>
              <div className="min-w-0 border-t border-line xl:border-t-0">
                <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-2">
                  <p className="text-[13px] font-medium text-ink-900">Sample draw</p>
                  <Button variant="ghost" size="sm" onClick={() => setSeed((s) => s + 7919)} disabled={!sample}><Shuffle className="h-3.5 w-3.5" />Draw another</Button>
                </div>
                <div className="px-4 py-3">
                  {!bank ? <p className="text-[13px] text-ink-500">Loading the question bank…</p>
                    : !bpValid ? <p className="text-[13px] text-ink-500">Fix the distribution totals to preview a paper.</p>
                    : sample?.error ? <Alert tone="error" title="Paper cannot be generated">{sample.error}</Alert>
                    : (<>
                      <p className="mb-2 text-[12.5px] text-ink-500" data-testid="sample-paper-ok">{sample!.paper.length} questions drawn with no duplicates. Every candidate gets a different draw.</p>
                      <ol className="scroll-thin max-h-64 overflow-y-auto text-[13px]">
                        {sample!.paper.map((q, i) => (
                          <li key={q.id} className="flex items-baseline gap-2 border-b border-line py-1 last:border-0">
                            <span className="tabular w-6 shrink-0 text-right text-ink-400">{i + 1}</span>
                            <span className="min-w-0 flex-1 truncate text-ink-900" title={q.text}>{q.topic}</span>
                            <span className="hidden shrink-0 truncate text-[12px] text-ink-500 sm:block">{q.subject}</span>
                            <span className="w-20 shrink-0 text-right text-[12px] text-ink-500">{DIFF_LABEL[q.difficulty]}</span>
                          </li>
                        ))}
                      </ol>
                    </>)}
                </div>
              </div>
            </div>
          </Section>

          <Section title="Eligibility and attempts">
            <div id="eligibility" className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_200px]">
              <Field label="Eligibility" htmlFor="a-elig" error={show('eligibility')} required hint="Who is allowed to take this assessment."><Input id="a-elig" value={a.eligibility} maxLength={160} invalid={!!show('eligibility')} onChange={(e) => set('eligibility', e.target.value)} /></Field>
              <NumField id="a-attempts" label="Attempts allowed" value={a.maxAttempts} onChange={(n) => set('maxAttempts', n)} error={show('maxAttempts')} hint="Reassessments granted after review are recorded separately." />
            </div>
          </Section>

          <Section title="Security rules" description="What the examination window requires and when a session is flagged for human review." actions={<DemoBadge />}>
            <div id="security">
              <div className="divide-y divide-line">
                <ToggleRow title="Require full screen" note="Leaving full screen is recorded as a security event." checked={sec.requireFullscreen} onChange={(v) => setSec({ ...sec, requireFullscreen: v })} />
                <ToggleRow title="Require webcam" note="Requested only after the candidate has read the reason and given consent." checked={sec.requireWebcam} onChange={(v) => setSec({ ...sec, requireWebcam: v })} />
                <ToggleRow title="Require microphone" note="Requested only after consent. Audio is not analysed in this build." checked={sec.requireMic} onChange={(v) => setSec({ ...sec, requireMic: v })} />
                <ToggleRow title="On-screen calculator" note="Show a basic calculator inside the examination window." checked={a.calculatorAllowed} onChange={(v) => set('calculatorAllowed', v)} />
              </div>
              <div className="mt-4 grid gap-4 border-t border-line pt-4 sm:grid-cols-2 xl:grid-cols-4">
                <NumField id="s-warn" label="Warn candidate after" suffix="events" value={sec.warnAfter} onChange={(n) => setSec({ ...sec, warnAfter: n })} error={show('warnAfter')} />
                <NumField id="s-flag" label="Flag for review after" suffix="events" value={sec.flagAfter} onChange={(n) => setSec({ ...sec, flagAfter: n })} error={show('flagAfter')} />
              </div>
              <p className="mt-3 text-[12.5px] leading-relaxed text-ink-500">Browser checks record events such as tab switches and leaving full screen. They cannot block operating-system screenshots, screen recording or a second device. A flag sends the session to a person for review and never fails a candidate on its own.</p>
            </div>
          </Section>

          <Section title="Randomisation">
            <div id="randomisation" className="divide-y divide-line">
              <ToggleRow title="Randomise question order and answer options" note="Every candidate receives an independently shuffled paper. True or False options keep their natural order." checked={a.randomise} onChange={(v) => set('randomise', v)} />
              <ToggleRow title="Draw a different question set per candidate" note="Questions are drawn from the bank for each attempt using the blueprint above." fixed="Always on" />
            </div>
          </Section>

          <Section title="Result publishing">
            <div id="results">
              <div className="grid gap-2 sm:grid-cols-2" role="radiogroup" aria-label="Result publishing">
                {([['AFTER_REVIEW', 'After session review', 'The result is released once the session has no open security review.'], ['IMMEDIATE', 'On submission', 'The candidate sees the result as soon as the examination is submitted.']] as const).map(([v, t, d]) => (
                  <button key={v} type="button" role="radio" aria-checked={a.resultPublishing === v} onClick={() => set('resultPublishing', v)} data-testid={`publishing-${v}`}
                    className={cn('flex items-start gap-3 rounded-md border px-3 py-2.5 text-left', a.resultPublishing === v ? 'border-brand bg-brand-50' : 'border-line-strong hover:bg-surface')}>
                    <span className={cn('mt-1 flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full border', a.resultPublishing === v ? 'border-ink-900' : 'border-ink-300')}>{a.resultPublishing === v && <span className="h-1.5 w-1.5 rounded-full bg-ink-900" />}</span>
                    <span><span className="block text-[13.5px] font-medium text-ink-900">{t}</span><span className="mt-0.5 block text-[12.5px] leading-snug text-ink-500">{d}</span></span>
                  </button>
                ))}
              </div>
              <div className="mt-3 border-t border-line pt-1">
                <ToggleRow title="Disclose correct answers in the report" note="When off, the report shows outcomes per topic but never the answer key or explanations." checked={a.discloseAnswers} onChange={(v) => set('discloseAnswers', v)} />
              </div>
            </div>
          </Section>

          <Section title="Score categories" description="Provisional screening categories based on this assessment alone, listed from highest to lowest. The three keys are fixed because tagging and recommendations depend on them." flush>
            <div id="categories">
              <div className="scroll-thin overflow-x-auto">
                <table className="w-full min-w-[720px] border-collapse">
                  <thead><tr className="border-b border-line"><th className="th w-28">Key</th><th className="th w-28">Range</th><th className="th w-28">Minimum %</th><th className="th">Label</th><th className="th">Description in the report</th></tr></thead>
                  <tbody className="divide-y divide-line">
                    {a.categories.map((c, i) => { const upper = i === 0 ? 100 : a.categories[i - 1].min - 1; return (
                      <tr key={c.key} className="align-top">
                        <td className="td pt-3.5 font-mono text-[12px] text-ink-500">{c.key}</td>
                        <td className="td tabular pt-3.5 text-ink-500">{Number.isFinite(c.min) ? c.min : '?'} to {upper}%</td>
                        <td className="td py-1.5"><Input aria-label={`${c.key} minimum score`} type="number" min={0} max={100} value={Number.isFinite(c.min) ? c.min : ''} invalid={!!show(`cat_${i}_min`)} className="tabular h-8 w-20" onChange={(e) => set('categories', a.categories.map((x, j) => (j === i ? { ...x, min: num(e.target.value) } : x)))} />{show(`cat_${i}_min`) && <p role="alert" className="mt-1 text-[12px] text-danger">{show(`cat_${i}_min`)}</p>}</td>
                        <td className="td py-1.5"><Input aria-label={`${c.key} label`} value={c.label} maxLength={120} invalid={!!show(`cat_${i}_label`)} className="h-8" onChange={(e) => set('categories', a.categories.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)))} /></td>
                        <td className="td py-1.5"><Input aria-label={`${c.key} description`} value={c.description} maxLength={300} className="h-8" onChange={(e) => set('categories', a.categories.map((x, j) => (j === i ? { ...x, description: e.target.value } : x)))} /></td>
                      </tr>
                    ); })}
                  </tbody>
                </table>
              </div>
              {show('cat_last') && <p role="alert" className="border-t border-line px-4 py-2 text-[12.5px] text-danger">{errors.cat_last}</p>}
              <p className="border-t border-line px-4 py-2.5 text-[12.5px] leading-relaxed text-ink-500">Categories describe readiness on this assessment only. They are not an employer standard, and scores are never adjusted to steer a candidate towards training.</p>
            </div>
          </Section>

          <p className="flex flex-wrap items-center gap-2 text-[12.5px] leading-relaxed text-ink-500"><DemoBadge />In this preview the paper is generated and scored on the server from the seeded bank, and these settings are passed as a validated, bounded override when an attempt starts. In production they are read from the database on the server and never accepted from a browser.</p>
        </div>
      </div>

      <CandidatePreview open={preview} onClose={() => setPreview(false)} a={a} blueprints={bps} security={sec} />
      <ConfirmDialog open={confirm === 'publish'} onClose={() => setConfirm(null)} tone="primary" confirmLabel="Publish" title="Publish this assessment?"
        description={`${dirty ? 'Your unsaved changes are saved first. ' : ''}Candidates with a verified payment will be able to start it. ${live} attempt${live === 1 ? '' : 's'} in progress keep the paper already issued.`} onConfirm={publish} />
      <ConfirmDialog open={confirm === 'archive'} onClose={() => setConfirm(null)} tone="danger" confirmLabel="Archive" title="Archive this assessment?"
        description={`It will be closed to new attempts. Completed results and reports stay available, and ${live} attempt${live === 1 ? '' : 's'} in progress continue unchanged.${dirty ? ' Unsaved changes are not saved.' : ''}`} onConfirm={archive} />
    </div>
  );
}
