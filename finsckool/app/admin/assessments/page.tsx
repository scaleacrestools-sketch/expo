'use client';
import * as React from 'react';
import { AlertTriangle, CheckCircle2, Plus, RotateCcw, Save, Shuffle, Trash2 } from 'lucide-react';
import type { Blueprint, Difficulty, Question, Settings } from '@/types';
import { Alert, Badge, Button, Card, CardBody, CardHeader, DemoBadge, Field, Input, PageHeader, PageSkeleton, Select, StatCard, Switch, Tabs, useToast } from '@/components/ui';
import { useActor } from '@/hooks/use-session';
import { useTab } from '@/hooks/use-tab';
import { allocate, eligible, generatePaper } from '@/features/assessments/engine';
import { DIFF_LABEL, DIFF_TONE, useQuestionBank } from '@/features/questions/use-question-bank';
import { BLUEPRINT_SUBJECTS } from '@/config/app';
import { DEFAULT_BLUEPRINTS, DEFAULT_SETTINGS } from '@/config/defaults';
import { saveAssessmentConfig } from '@/services/mock/actions-content';
import { cn } from '@/lib/utils';

const DIFFS: Difficulty[] = ['BEGINNER', 'INTERMEDIATE', 'ADVANCED'];
const TABS = ['settings', 'blueprints', 'categories'] as const;
// The preview exam is generated on the server from the seeded bank, so blueprints can only use its subjects.
const SERVER_SUBJECTS = BLUEPRINT_SUBJECTS.map((s) => s.subject);
type A = Settings['assessment'];
const num = (v: string) => (v.trim() === '' ? NaN : Number(v));

function validate(a: A, bps: Blueprint[]) {
  const e: Record<string, string> = {};
  const int = (n: number) => Number.isInteger(n);
  if (a.name.trim().length < 3) e.name = 'Enter an assessment name.';
  if (!int(a.totalQuestions) || a.totalQuestions < 1 || a.totalQuestions > 100) e.totalQuestions = 'Enter a whole number from 1 to 100.';
  if (!(a.marksPerQuestion > 0) || a.marksPerQuestion > 10) e.marksPerQuestion = 'Enter a value above 0 and up to 10.';
  if (!int(a.durationMinutes) || a.durationMinutes < 1 || a.durationMinutes > 240) e.durationMinutes = 'Enter 1 to 240 minutes.';
  if (!(a.negativeMarking >= 0) || a.negativeMarking > 2) e.negativeMarking = 'Enter 0 (disabled) up to 2 marks.';
  else if (a.negativeMarking > a.marksPerQuestion) e.negativeMarking = 'Cannot exceed the marks per question.';
  if (!int(a.maxAttempts) || a.maxAttempts < 1 || a.maxAttempts > 5) e.maxAttempts = 'Enter 1 to 5 attempts.';
  if (!int(a.accessHours) || a.accessHours < 1 || a.accessHours > 168) e.accessHours = 'Enter 1 to 168 hours.';
  a.categories.forEach((c, i) => {
    if (c.label.trim().length < 3) e[`cat_${i}_label`] = 'Enter a label.';
    if (!(c.min >= 0 && c.min <= 100)) e[`cat_${i}_min`] = 'Enter 0 to 100.';
    if (i > 0 && !(c.min < a.categories[i - 1].min)) e[`cat_${i}_min`] = 'Must be lower than the category above.';
  });
  if (a.categories.length && a.categories[a.categories.length - 1].min !== 0) e.cat_last = 'The lowest category must start at 0% so every score falls into a category.';
  for (const b of bps) {
    const total = b.subjects.reduce((s, x) => s + (Number.isFinite(x.count) ? x.count : 0), 0);
    if (total !== a.totalQuestions) e[`bp_${b.id}_subjects`] = `Subject counts add up to ${total}. They must equal the total of ${Number.isFinite(a.totalQuestions) ? a.totalQuestions : '?'} questions.`;
    if (b.subjects.some((s) => !Number.isInteger(s.count) || s.count < 0 || s.count > 60)) e[`bp_${b.id}_subjects`] = 'Each subject needs a whole number of questions from 0 to 60.';
    if (new Set(b.subjects.map((s) => s.subject)).size !== b.subjects.length) e[`bp_${b.id}_subjects`] = 'Each subject can appear only once.';
    const d = DIFFS.reduce((s, k) => s + (Number.isFinite(b.difficulty[k]) ? b.difficulty[k] : 0), 0);
    if (d !== 100 || DIFFS.some((k) => !(b.difficulty[k] >= 0))) e[`bp_${b.id}_difficulty`] = `Difficulty mix adds up to ${d}%. It must total 100%.`;
  }
  return e;
}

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

function BlueprintEditor({ bp, total, errors, onChange, bank }: { bp: Blueprint; total: number; errors: Record<string, string>; onChange: (b: Blueprint) => void; bank: Question[] | null }) {
  const [seed, setSeed] = React.useState(20261207);
  const weights = DIFFS.map((d) => bp.difficulty[d]);
  const subjTotal = bp.subjects.reduce((s, x) => s + (Number.isFinite(x.count) ? x.count : 0), 0);
  const diffTotal = DIFFS.reduce((s, k) => s + (Number.isFinite(bp.difficulty[k]) ? bp.difficulty[k] : 0), 0);
  const unused = SERVER_SUBJECTS.filter((s) => !bp.subjects.some((x) => x.subject === s));
  const pool = React.useMemo(() => (bank ? eligible(bank, bp.audience) : null), [bank, bp.audience]);
  const rows = bp.subjects.map((s) => {
    const count = Number.isInteger(s.count) && s.count >= 0 ? s.count : 0;
    const quota = allocate(count, weights);
    const avail = DIFFS.map((d) => (pool ? pool.filter((q) => q.subject === s.subject && q.difficulty === d).length : null));
    const availTotal = pool ? pool.filter((q) => q.subject === s.subject).length : null;
    return { ...s, count, quota, avail, availTotal };
  });
  const colTotals = DIFFS.map((_, i) => rows.reduce((a, r) => a + r.quota[i], 0));
  const valid = !errors[`bp_${bp.id}_subjects`] && !errors[`bp_${bp.id}_difficulty`];
  const sample = React.useMemo(() => {
    if (!bank || !valid) return null;
    try {
      const byId = new Map(bank.map((q) => [q.id, q]));
      return { paper: generatePaper(bank, bp, seed).map((p) => byId.get(p.qid)!), error: '' };
    } catch (err) { return { paper: [] as Question[], error: err instanceof Error ? err.message : 'Paper could not be generated.' }; }
  }, [bank, bp, seed, valid]);

  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
      <div className="min-w-0 space-y-5">
        <Card>
          <CardHeader title="Subject distribution" description="Number of questions drawn from each subject." action={<Badge tone={subjTotal === total ? 'green' : 'red'}>{subjTotal} of {Number.isFinite(total) ? total : '?'} questions</Badge>} />
          <CardBody className="space-y-2.5">
            {bp.subjects.map((s, i) => (
              <div key={s.subject} className="flex items-center gap-2">
                <label htmlFor={`${bp.id}-s-${i}`} className="min-w-0 flex-1 truncate text-sm text-ink-900">{s.subject}</label>
                <Input id={`${bp.id}-s-${i}`} type="number" min={0} step={1} value={Number.isFinite(s.count) ? s.count : ''} aria-label={`Questions from ${s.subject}`} className="tabular h-9 w-20 text-right"
                  onChange={(e) => onChange({ ...bp, subjects: bp.subjects.map((x, j) => (j === i ? { ...x, count: num(e.target.value) } : x)) })} />
                <Button variant="ghost" size="sm" aria-label={`Remove ${s.subject}`} disabled={bp.subjects.length <= 1} onClick={() => onChange({ ...bp, subjects: bp.subjects.filter((_, j) => j !== i) })}><Trash2 className="h-4 w-4" /></Button>
              </div>
            ))}
            {unused.length > 0 && (
              <div className="flex items-center gap-2 border-t border-line pt-3">
                <Select aria-label="Add a subject" value="" onChange={(e) => e.target.value && onChange({ ...bp, subjects: [...bp.subjects, { subject: e.target.value, count: 0 }] })} className="h-9 text-[13px]">
                  <option value="">Add a subject…</option>{unused.map((s) => <option key={s} value={s}>{s}</option>)}
                </Select>
                <Plus className="h-4 w-4 shrink-0 text-ink-400" aria-hidden />
              </div>
            )}
            {errors[`bp_${bp.id}_subjects`] && <p role="alert" className="text-xs text-danger">{errors[`bp_${bp.id}_subjects`]}</p>}
          </CardBody>
        </Card>
        <Card>
          <CardHeader title="Difficulty mix" description="Applied inside every subject using largest-remainder rounding." action={<Badge tone={diffTotal === 100 ? 'green' : 'red'}>{diffTotal}% of 100%</Badge>} />
          <CardBody>
            <div className="grid grid-cols-3 gap-3">
              {DIFFS.map((d) => <NumField key={d} id={`${bp.id}-d-${d}`} label={DIFF_LABEL[d]} suffix="%" value={bp.difficulty[d]} onChange={(n) => onChange({ ...bp, difficulty: { ...bp.difficulty, [d]: n } })} />)}
            </div>
            <div className="mt-4 flex h-2.5 overflow-hidden rounded-full bg-line" aria-hidden>
              <div className="bg-success" style={{ width: `${Math.max(0, bp.difficulty.BEGINNER || 0)}%` }} /><div className="bg-warning" style={{ width: `${Math.max(0, bp.difficulty.INTERMEDIATE || 0)}%` }} /><div className="bg-danger" style={{ width: `${Math.max(0, bp.difficulty.ADVANCED || 0)}%` }} />
            </div>
            {errors[`bp_${bp.id}_difficulty`] && <p role="alert" className="mt-2 text-xs text-danger">{errors[`bp_${bp.id}_difficulty`]}</p>}
          </CardBody>
        </Card>
      </div>

      <div className="min-w-0 space-y-5">
        <Card>
          <CardHeader title="Live allocation preview" description="How each candidate paper is composed with the values on the left. Figures in brackets show approved and published questions available in the bank." />
          <CardBody className="pt-3">
            <div className="scroll-thin overflow-x-auto">
              <table className="w-full min-w-[460px] border-collapse text-sm" data-testid="allocation-preview">
                <thead><tr className="border-b border-line"><th className="th pl-0">Subject</th>{DIFFS.map((d) => <th key={d} className="th text-right">{DIFF_LABEL[d]}</th>)}<th className="th pr-0 text-right">Total</th></tr></thead>
                <tbody className="divide-y divide-line">
                  {rows.map((r) => (
                    <tr key={r.subject}>
                      <td className="td pl-0 font-medium text-ink-900">{r.subject}</td>
                      {DIFFS.map((d, i) => { const short = r.avail[i] != null && r.avail[i]! < r.quota[i]; return (
                        <td key={d} className="td tabular text-right">{r.quota[i]}{r.avail[i] != null && <span className={cn('ml-1 text-[11px]', short ? 'font-semibold text-warning' : 'text-ink-400')}>({r.avail[i]})</span>}</td>
                      ); })}
                      <td className="td tabular pr-0 text-right font-semibold text-ink-900">{r.count}{r.availTotal != null && <span className={cn('ml-1 text-[11px] font-normal', r.availTotal < r.count ? 'font-semibold text-danger' : 'text-ink-400')}>({r.availTotal})</span>}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot><tr className="border-t border-line"><td className="td pl-0 font-semibold text-ink-900">Paper total</td>{colTotals.map((c, i) => <td key={i} className="td tabular text-right font-semibold text-ink-900">{c}</td>)}<td className="td tabular pr-0 text-right font-bold text-ink-900">{subjTotal}</td></tr></tfoot>
              </table>
            </div>
            {rows.some((r) => r.avail.some((a, i) => a != null && a < r.quota[i]) && (r.availTotal ?? 0) >= r.count) && (
              <p className="mt-3 flex gap-1.5 text-xs text-amber-800"><AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />Where a difficulty band is short, the engine back-fills from the same subject so the subject quota still holds.</p>
            )}
            {rows.some((r) => r.availTotal != null && r.availTotal < r.count) && (
              <p role="alert" className="mt-3 flex gap-1.5 text-xs text-danger"><AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />The bank has too few published questions for at least one subject. A paper cannot be generated with this blueprint.</p>
            )}
          </CardBody>
        </Card>
        <Card>
          <CardHeader title="Sample paper" description="A randomised draw from the question bank using this blueprint. Every candidate gets a different one." action={<Button variant="outline" size="sm" onClick={() => setSeed((s) => s + 7919)} disabled={!sample}><Shuffle className="h-3.5 w-3.5" />Draw another</Button>} />
          <CardBody className="pt-3">
            {!bank ? <p className="text-[13px] text-ink-500">Loading the question bank…</p>
              : !valid ? <p className="text-[13px] text-ink-500">Fix the blueprint totals to preview a paper.</p>
              : sample?.error ? <Alert tone="error" title="Paper cannot be generated">{sample.error}</Alert>
              : (
                <>
                  <p className="mb-2 flex items-center gap-1.5 text-[13px] text-success" data-testid="sample-paper-ok"><CheckCircle2 className="h-4 w-4" />{sample!.paper.length} questions drawn with no duplicates.</p>
                  <ol className="scroll-thin max-h-72 space-y-1 overflow-y-auto pr-1 text-[13px]">
                    {sample!.paper.map((q, i) => (
                      <li key={q.id} className="flex items-center gap-2 rounded-md px-1.5 py-1 hover:bg-surface">
                        <span className="tabular w-6 shrink-0 text-right text-ink-400">{i + 1}.</span>
                        <span className="min-w-0 flex-1 truncate text-ink-700" title={q.text}>{q.topic} <span className="text-ink-400">· {q.subject}</span></span>
                        <Badge tone={DIFF_TONE[q.difficulty]}>{DIFF_LABEL[q.difficulty]}</Badge>
                      </li>
                    ))}
                  </ol>
                </>
              )}
          </CardBody>
        </Card>
      </div>
    </div>
  );
}

export default function AssessmentsPage() {
  const { db, loaded, error: bankError } = useQuestionBank();
  const actor = useActor();
  const toast = useToast();
  const [tab, setTab] = useTab(TABS);
  const [form, setForm] = React.useState<A | null>(null);
  const [bps, setBps] = React.useState<Blueprint[] | null>(null);
  const [audience, setAudience] = React.useState<'FRESHER' | 'PROFESSIONAL'>('FRESHER');
  const [showErrors, setShowErrors] = React.useState(false);

  React.useEffect(() => {
    if (db && !form) { setForm(structuredClone(db.settings.assessment)); setBps(structuredClone(db.blueprints)); }
  }, [db, form]);
  if (!db || !form || !bps) return <PageSkeleton />;

  const a: A = { ...form, totalMarks: Number.isFinite(form.totalQuestions * form.marksPerQuestion) ? Math.round(form.totalQuestions * form.marksPerQuestion * 100) / 100 : NaN };
  const errors = validate(a, bps);
  const errorCount = Object.keys(errors).length;
  const dirty = JSON.stringify(a) !== JSON.stringify(db.settings.assessment) || JSON.stringify(bps) !== JSON.stringify(db.blueprints);
  const set = <K extends keyof A>(k: K, v: A[K]) => setForm((f) => ({ ...f!, [k]: v }));
  const show = (k: string) => (showErrors || dirty ? errors[k] : undefined);
  const bank = loaded ? db.questions : null;
  const tabErr = {
    settings: ['name', 'totalQuestions', 'marksPerQuestion', 'durationMinutes', 'negativeMarking', 'maxAttempts', 'accessHours'].some((k) => errors[k]),
    blueprints: Object.keys(errors).some((k) => k.startsWith('bp_')),
    categories: Object.keys(errors).some((k) => k.startsWith('cat_')),
  };

  const save = () => {
    setShowErrors(true);
    if (errorCount) { toast({ tone: 'error', title: 'Configuration not saved', description: `Fix ${errorCount} validation ${errorCount === 1 ? 'issue' : 'issues'} first.` }); const first = TABS.find((t) => tabErr[t]); if (first) setTab(first); return; }
    const prev = db.settings.assessment;
    const changes: string[] = [];
    (['name', 'totalQuestions', 'marksPerQuestion', 'durationMinutes', 'negativeMarking', 'maxAttempts', 'accessHours', 'calculatorAllowed', 'discloseAnswers'] as const).forEach((k) => { if (prev[k] !== a[k]) changes.push(`${k}: ${String(prev[k])} → ${String(a[k])}`); });
    if (JSON.stringify(prev.categories) !== JSON.stringify(a.categories)) changes.push('score categories updated');
    if (JSON.stringify(bps) !== JSON.stringify(db.blueprints)) changes.push('blueprints updated');
    saveAssessmentConfig(a, bps, actor, changes.join('; ') || 'No changes');
    setForm(structuredClone(a));
    toast({ tone: 'success', title: 'Assessment configuration saved', description: 'New attempts will use these settings. Completed attempts are not affected.' });
  };
  const discard = () => { setForm(structuredClone(db.settings.assessment)); setBps(structuredClone(db.blueprints)); setShowErrors(false); };
  const restoreDefaults = () => { setForm(structuredClone(DEFAULT_SETTINGS.assessment)); setBps(structuredClone(DEFAULT_BLUEPRINTS)); };
  const bp = bps.find((b) => b.audience === audience) ?? bps[0];

  return (
    <div>
      <PageHeader eyebrow="Assessment Management" title="Assessment configuration" description="Paper structure, timing, scoring and the separate blueprints for freshers and working professionals."
        actions={<>
          <Button variant="ghost" onClick={restoreDefaults} title="Load the default configuration into the form"><RotateCcw className="h-4 w-4" />Load defaults</Button>
          <Button variant="outline" onClick={discard} disabled={!dirty}>Discard changes</Button>
          <Button variant="primary" onClick={save} disabled={!dirty} data-testid="save-config"><Save className="h-4 w-4" />Save configuration</Button>
        </>} />

      <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-5">
        <StatCard label="Questions" value={Number.isFinite(a.totalQuestions) ? a.totalQuestions : '?'} />
        <StatCard label="Total marks" value={Number.isFinite(a.totalMarks) ? a.totalMarks : '?'} />
        <StatCard label="Duration" value={`${Number.isFinite(a.durationMinutes) ? a.durationMinutes : '?'} min`} />
        <StatCard label="Negative marking" value={a.negativeMarking > 0 ? `−${a.negativeMarking}` : 'Disabled'} />
        <StatCard label="Access validity" value={`${Number.isFinite(a.accessHours) ? a.accessHours : '?'} hrs`} hint={`${Number.isFinite(a.maxAttempts) ? a.maxAttempts : '?'} attempt${a.maxAttempts === 1 ? '' : 's'}`} />
      </div>

      <Alert tone="info" className="mb-5" title="How these settings are applied in this preview">
        <span className="mr-2 inline-flex align-middle"><DemoBadge /></span>
        The examination paper is generated and scored on the server from the seeded question bank. Duration, negative marking, attempts, score categories and the blueprint saved here are passed to the server as a validated, bounded override when a candidate starts a test. In production these values are read from the database on the server and are never accepted from a browser.
      </Alert>
      {bankError && <Alert tone="warning" className="mb-5" title="Question bank not loaded">{bankError} Availability figures and the sample paper are hidden.</Alert>}
      {dirty && errorCount > 0 && <Alert tone="error" className="mb-5" title={`${errorCount} validation ${errorCount === 1 ? 'issue' : 'issues'} to fix before saving`}>{Object.values(errors).slice(0, 3).join(' ')}</Alert>}
      {dirty && errorCount === 0 && <Alert tone="warning" className="mb-5">You have unsaved changes.</Alert>}

      <Tabs className="mb-5" value={tab} onChange={(v) => setTab(v as (typeof TABS)[number])} tabs={[
        { value: 'settings', label: tabErr.settings ? 'General settings •' : 'General settings' },
        { value: 'blueprints', label: tabErr.blueprints ? 'Blueprints •' : 'Blueprints', count: bps.length },
        { value: 'categories', label: tabErr.categories ? 'Score categories •' : 'Score categories', count: a.categories.length },
      ]} />

      {tab === 'settings' && (
        <div className="grid gap-5 lg:grid-cols-2">
          <Card>
            <CardHeader title="Paper structure" description="Total marks are derived from the number of questions and the marks per question." />
            <CardBody className="grid gap-4 sm:grid-cols-2">
              <Field label="Assessment name" htmlFor="a-name" error={show('name')} required className="sm:col-span-2"><Input id="a-name" value={a.name} maxLength={80} invalid={!!show('name')} onChange={(e) => set('name', e.target.value)} /></Field>
              <NumField id="a-total" label="Total questions" value={a.totalQuestions} onChange={(n) => set('totalQuestions', n)} error={show('totalQuestions')} />
              <NumField id="a-mpq" label="Marks per question" value={a.marksPerQuestion} step={0.5} onChange={(n) => set('marksPerQuestion', n)} error={show('marksPerQuestion')} />
              <Field label="Total marks" htmlFor="a-marks" hint="Calculated automatically."><Input id="a-marks" value={Number.isFinite(a.totalMarks) ? a.totalMarks : ''} readOnly disabled className="tabular" /></Field>
              <NumField id="a-neg" label="Negative marking per wrong answer" value={a.negativeMarking} step={0.25} suffix="marks" onChange={(n) => set('negativeMarking', n)} error={show('negativeMarking')} hint="0 disables negative marking (default)." />
            </CardBody>
          </Card>
          <Card>
            <CardHeader title="Timing and access" description="Access opens when payment is verified. A candidate who starts before expiry gets the full duration." />
            <CardBody className="grid gap-4 sm:grid-cols-2">
              <NumField id="a-dur" label="Duration" value={a.durationMinutes} suffix="minutes" onChange={(n) => set('durationMinutes', n)} error={show('durationMinutes')} />
              <NumField id="a-access" label="Access validity" value={a.accessHours} suffix="hours" onChange={(n) => set('accessHours', n)} error={show('accessHours')} />
              <NumField id="a-attempts" label="Maximum attempts" value={a.maxAttempts} onChange={(n) => set('maxAttempts', n)} error={show('maxAttempts')} hint="Reassessments granted by an admin are recorded separately." />
            </CardBody>
          </Card>
          <Card className="lg:col-span-2">
            <CardHeader title="Examination behaviour" />
            <CardBody className="divide-y divide-line pt-2">
              {[
                { k: 'calculatorAllowed' as const, t: 'On-screen calculator', d: 'Show a basic calculator inside the examination window.' },
                { k: 'discloseAnswers' as const, t: 'Disclose correct answers after submission', d: 'When off, the report shows outcomes per question but never the answer key or explanations.' },
              ].map((r) => (
                <div key={r.k} className="flex items-center justify-between gap-4 py-3"><div><p className="text-sm font-medium text-ink-900">{r.t}</p><p className="text-[13px] text-ink-500">{r.d}</p></div><Switch label={r.t} checked={a[r.k]} onChange={(v) => set(r.k, v)} /></div>
              ))}
              <div className="flex items-center justify-between gap-4 py-3"><div><p className="text-sm font-medium text-ink-900">Shuffle question order and answer options</p><p className="text-[13px] text-ink-500">Always on. Every candidate receives an independently randomised paper; True or False options keep their natural order.</p></div><Badge tone="green" dot>Always on</Badge></div>
            </CardBody>
          </Card>
        </div>
      )}

      {tab === 'blueprints' && (
        <div>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex rounded-lg border border-line bg-white p-1 shadow-sm" role="group" aria-label="Blueprint audience">
              {bps.map((b) => <button key={b.id} onClick={() => setAudience(b.audience)} aria-pressed={audience === b.audience} className={cn('rounded-md px-3 py-1.5 text-[13px] font-medium transition-colors', audience === b.audience ? 'bg-ink text-white' : 'text-ink-700 hover:bg-surface')}>{b.name}{Object.keys(errors).some((k) => k.startsWith(`bp_${b.id}_`)) && <span className="ml-1 text-danger" aria-label="has errors">•</span>}</button>)}
            </div>
            <p className="text-[13px] text-ink-500">Candidates are routed to a blueprint by the candidate type chosen at registration.</p>
          </div>
          <BlueprintEditor key={bp.id} bp={bp} total={a.totalQuestions} errors={errors} bank={bank} onChange={(nb) => setBps(bps.map((b) => (b.id === nb.id ? nb : b)))} />
        </div>
      )}

      {tab === 'categories' && (
        <Card>
          <CardHeader title="Score categories" description="Provisional internal screening categories based on a single assessment. Listed from highest to lowest; each applies from its minimum score up to the category above. Labels, thresholds and descriptions are configurable. The three category keys are fixed because tagging and recommendations depend on them." />
          <CardBody className="space-y-4">
            {a.categories.map((c, i) => {
              const upper = i === 0 ? 100 : a.categories[i - 1].min - 1;
              return (
                <div key={c.key} className="rounded-lg border border-line p-4">
                  <div className="mb-3"><Badge tone="slate">{c.key}</Badge></div>
                  <div className="grid gap-3 md:grid-cols-[1.4fr_130px_2fr] md:items-start">
                    <Field label="Label" htmlFor={`c-l-${i}`} error={show(`cat_${i}_label`)} required><Input id={`c-l-${i}`} value={c.label} maxLength={120} invalid={!!show(`cat_${i}_label`)} onChange={(e) => set('categories', a.categories.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)))} /></Field>
                    <NumField id={`c-m-${i}`} label="Minimum score" suffix="%" value={c.min} error={show(`cat_${i}_min`)} onChange={(n) => set('categories', a.categories.map((x, j) => (j === i ? { ...x, min: n } : x)))} />
                    <Field label="Description shown in the report" htmlFor={`c-d-${i}`}><Input id={`c-d-${i}`} value={c.description} maxLength={300} onChange={(e) => set('categories', a.categories.map((x, j) => (j === i ? { ...x, description: e.target.value } : x)))} /></Field>
                  </div>
                  <p className="tabular mt-2 text-xs text-ink-400">Applies to scores from {Number.isFinite(c.min) ? c.min : '?'}% to {upper}%.</p>
                </div>
              );
            })}
            {show('cat_last') && <p role="alert" className="text-xs text-danger">{errors.cat_last}</p>}
            <Alert tone="info">Categories describe readiness on this assessment only. They are not a universal employer standard, and scores are never adjusted to steer a candidate towards training.</Alert>
          </CardBody>
        </Card>
      )}
    </div>
  );
}
