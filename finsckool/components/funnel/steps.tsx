'use client';
import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, ArrowRight, Check, Lock } from 'lucide-react';
import { Alert, Button, Checkbox, DemoBadge, Field, Input, Select, Skeleton, Textarea, useToast } from '@/components/ui';
import { normalizeIndianPhone } from '@/features/students/validation';
import { readAttribution } from '@/features/students/attribution';
import { DEMO_MODE, DOMAINS, INDIAN_STATES } from '@/config/app';
import { DEFAULT_SETTINGS } from '@/config/defaults';
import { api, useSession } from '@/hooks/use-session';
import { useDemo } from '@/services/mock/store';
import { registerStudent } from '@/services/mock/actions';
import { cn, inr } from '@/lib/utils';
import type { CandidateType } from '@/types';
import { STEPS, clearDraft, firstIncomplete, stepPath, useDraft, type Draft } from './draft';

const QUALS = ['BCom', 'BBA', 'BA Economics', 'BTech / BE', 'MBA Finance', 'MCom', 'CA Inter', 'CA', 'CFA Level 1 Candidate', 'CFA Level 2 Candidate', 'CFA Charterholder', 'Other'];
const TYPES: { v: CandidateType; l: string; d: string }[] = [
  { v: 'STUDENT', l: 'Student', d: 'Currently studying' },
  { v: 'FRESHER', l: 'Fresher', d: 'Graduated, no full-time experience yet' },
  { v: 'WORKING_PROFESSIONAL', l: 'Working Professional', d: 'Currently employed' },
  { v: 'CAREER_SWITCHER', l: 'Career Switcher', d: 'Moving into finance from another field' },
];
const TYPE_LABEL = Object.fromEntries(TYPES.map((t) => [t.v, t.l])) as Record<string, string>;
const FINANCE_DOMAINS = DOMAINS.filter((d) => d !== 'Other Finance Roles');
const num = (v: unknown) => (v === '' || v == null ? undefined : Number(v));
const isPro = (t?: string) => t === 'WORKING_PROFESSIONAL' || t === 'CAREER_SWITCHER';

function StepHead({ index, title, description }: { index: number; title: string; description: string }) {
  return (
    <div className="mb-6">
      <p className="hidden text-[12.5px] font-medium text-ink-500 lg:block">Step {index + 1} of {STEPS.length}</p>
      <h1 className="mt-1 text-[24px] font-semibold leading-tight text-ink-900">{title}</h1>
      <p className="mt-1.5 text-[14px] text-ink-500">{description}</p>
    </div>
  );
}

function StepActions({ index, onBack, submitting, submitLabel }: { index: number; onBack?: () => void; submitting?: boolean; submitLabel?: React.ReactNode }) {
  return (
    <div className="mt-8 flex flex-col-reverse gap-2.5 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-between">
      {index > 0 ? <Button variant="ghost" onClick={onBack} data-testid="step-back"><ArrowLeft className="h-4 w-4" />Back</Button> : <span className="hidden sm:block" />}
      <Button type="submit" variant="primary" size="lg" loading={submitting} className="w-full sm:w-auto sm:min-w-[168px]" data-testid="step-continue">
        {submitLabel ?? <>Continue<ArrowRight className="h-4 w-4" /></>}
      </Button>
    </div>
  );
}

function FormSkeleton() { return <div className="space-y-5" aria-busy><Skeleton className="h-7 w-64" /><Skeleton className="h-4 w-80" /><Skeleton className="h-[42px] w-full" /><Skeleton className="h-[42px] w-full" /><Skeleton className="h-[42px] w-full" /></div>; }

/** Loads the draft, redirects to the first unfinished step when a later step is opened directly, then renders the form. */
function useStep(index: number) {
  const router = useRouter();
  const { data, ready, save } = useDraft();
  const allowed = ready && firstIncomplete(data) >= index;
  React.useEffect(() => { if (ready && !allowed) router.replace(stepPath(firstIncomplete(data))); }, [ready, allowed, data, router]);
  const go = (i: number) => { router.push(stepPath(i)); };
  return { data, ready: ready && allowed, save, go };
}

function ExistingAccount() {
  const { session } = useSession();
  const db = useDemo();
  const s = session?.role === 'STUDENT' ? db?.students.find((x) => x.id === session.userId) : undefined;
  if (!s) return null;
  const paid = s.paymentStatus === 'SUCCESS';
  return (
    <Alert tone="info" className="mb-5" title={`You are signed in as ${s.name} (${s.id})`}>
      {paid ? 'Your registration and payment are complete.' : 'Your registration is saved. Payment is still pending.'}{' '}
      <Link href={paid ? '/student/dashboard' : '/checkout'} className="link font-medium">{paid ? 'Open my dashboard' : 'Continue to payment'}</Link>
    </Alert>
  );
}

/* Step 1 */
export function PersonalStep() {
  const { data, ready, save, go } = useStep(0);
  if (!ready) return <FormSkeleton />;
  return <PersonalForm data={data} onDone={(v) => { save(v); go(1); }} />;
}
function PersonalForm({ data, onDone }: { data: Draft; onDone: (v: Draft) => void }) {
  const db = useDemo();
  const { register, handleSubmit, setError, formState: { errors } } = useForm<any>({ resolver: zodResolver(STEPS[0].schema as any), mode: 'onTouched', defaultValues: { name: data.name ?? '', email: data.email ?? '', phone: data.phone ?? '', city: data.city ?? '', state: data.state ?? '' } });
  const err = (k: string) => (errors as any)[k]?.message as string | undefined;
  const submit = handleSubmit((v) => {
    if (db?.students.some((s) => s.email.toLowerCase() === String(v.email).trim().toLowerCase())) { setError('email', { message: 'This email is already registered. Sign in to continue.' }); return; }
    onDone(v);
  });
  return (
    <form onSubmit={submit} noValidate>
      <StepHead index={0} title="Personal details" description="Used for your candidate account, receipt and assessment report." />
      <ExistingAccount />
      <div className="grid gap-x-4 gap-y-5 sm:grid-cols-2">
        <Field label="Full name" htmlFor="name" required error={err('name')} hint="As it should appear on your report." className="sm:col-span-2"><Input id="name" autoComplete="name" invalid={!!err('name')} {...register('name')} /></Field>
        <Field label="Email address" htmlFor="email" required error={err('email')}><Input id="email" type="email" autoComplete="email" invalid={!!err('email')} {...register('email')} /></Field>
        <Field label="WhatsApp number" htmlFor="phone" required error={err('phone')}>
          <div className="flex"><span className="inline-flex h-[42px] items-center rounded-l-md border border-r-0 border-line-strong bg-surface px-3 text-[13.5px] text-ink-500">+91</span><Input id="phone" inputMode="tel" autoComplete="tel-national" placeholder="10-digit mobile number" className="rounded-l-none" invalid={!!err('phone')} {...register('phone')} /></div>
        </Field>
        <Field label="City" htmlFor="city" required error={err('city')}><Input id="city" autoComplete="address-level2" invalid={!!err('city')} {...register('city')} /></Field>
        <Field label="State" htmlFor="state" required error={err('state')}><Select id="state" autoComplete="address-level1" invalid={!!err('state')} {...register('state')}><option value="">Select state</option>{INDIAN_STATES.map((s) => <option key={s}>{s}</option>)}</Select></Field>
      </div>
      <p className="mt-5 text-[12.5px] leading-relaxed text-ink-500">Assessment access details and your login code are sent to this email and WhatsApp number. Contact verification by one-time code happens at sign-in.</p>
      <StepActions index={0} />
    </form>
  );
}

/* Step 2 */
export function ProfessionalStep() {
  const { data, ready, save, go } = useStep(1);
  if (!ready) return <FormSkeleton />;
  return <ProfessionalForm data={data} onDone={(v) => { save(v); go(2); }} onBack={(v) => { save(v); go(0); }} />;
}
function ProfessionalForm({ data, onDone, onBack }: { data: Draft; onDone: (v: Draft) => void; onBack: (v: Draft) => void }) {
  const { register, handleSubmit, watch, getValues, formState: { errors } } = useForm<any>({
    resolver: zodResolver(STEPS[1].schema as any), mode: 'onTouched',
    defaultValues: { candidateType: data.candidateType ?? '', qualification: data.qualification ?? '', college: data.college ?? '', course: data.course ?? '', graduationYear: data.graduationYear ?? '', company: data.company ?? '', designation: data.designation ?? '', experienceYears: data.experienceYears ?? '', currentCtc: data.currentCtc ?? '', expectedCtc: data.expectedCtc ?? '' },
  });
  const err = (k: string) => (errors as any)[k]?.message as string | undefined;
  const type = watch('candidateType') as CandidateType | '';
  const pro = isPro(type);
  const qual = (
    <Field label="Highest qualification" htmlFor="qualification" required error={err('qualification')}>
      <Select id="qualification" invalid={!!err('qualification')} {...register('qualification')}><option value="">Select qualification</option>{QUALS.map((q) => <option key={q}>{q}</option>)}</Select>
    </Field>
  );
  return (
    <form onSubmit={handleSubmit(onDone)} noValidate>
      <StepHead index={1} title="Professional background" description="The questions below change with your answer." />
      <fieldset>
        <legend className="mb-2 text-[13px] font-medium text-ink-900">What best describes you? <span className="text-danger">*</span></legend>
        <div className="grid gap-2.5 sm:grid-cols-2">
          {TYPES.map((t) => (
            <label key={t.v} className={cn('flex cursor-pointer items-start gap-3 rounded-md border px-3.5 py-3 transition-colors', type === t.v ? 'border-brand bg-brand-50' : 'border-line-strong hover:bg-surface')}>
              <input type="radio" value={t.v} className="mt-[3px] h-4 w-4 accent-[#171717]" {...register('candidateType')} />
              <span><span className="block text-[14px] font-medium text-ink-900">{t.l}</span><span className="block text-[12.5px] text-ink-500">{t.d}</span></span>
            </label>
          ))}
        </div>
        {err('candidateType') && <p role="alert" className="mt-1.5 text-[12.5px] text-danger">{err('candidateType')}</p>}
      </fieldset>

      {type && !pro && (
        <div className="mt-6 grid gap-x-4 gap-y-5 sm:grid-cols-2">
          <Field label="College or university" htmlFor="college" required error={err('college')} className="sm:col-span-2"><Input id="college" invalid={!!err('college')} {...register('college')} /></Field>
          <Field label="Course" htmlFor="course" error={err('course')} hint="For example BCom (Hons) or MBA Finance."><Input id="course" invalid={!!err('course')} {...register('course')} /></Field>
          {qual}
          <Field label={type === 'STUDENT' ? 'Expected graduation year' : 'Graduation year'} htmlFor="graduationYear" error={err('graduationYear') && 'Enter a four-digit year'}><Input id="graduationYear" inputMode="numeric" maxLength={4} placeholder="YYYY" invalid={!!err('graduationYear')} {...register('graduationYear')} /></Field>
        </div>
      )}

      {pro && (
        <div className="mt-6 grid gap-x-4 gap-y-5 sm:grid-cols-2">
          <Field label={type === 'CAREER_SWITCHER' ? 'Current or most recent company' : 'Company'} htmlFor="company" required error={err('company')}><Input id="company" autoComplete="organization" invalid={!!err('company')} {...register('company')} /></Field>
          <Field label="Designation" htmlFor="designation" required error={err('designation')}><Input id="designation" autoComplete="organization-title" invalid={!!err('designation')} {...register('designation')} /></Field>
          <Field label="Total experience (years)" htmlFor="experienceYears" required error={err('experienceYears')}><Input id="experienceYears" inputMode="decimal" invalid={!!err('experienceYears')} {...register('experienceYears')} /></Field>
          {qual}
          <Field label="Current CTC (₹ LPA)" htmlFor="currentCtc" error={err('currentCtc') && 'Enter a number in lakhs per annum'} hint="Optional"><Input id="currentCtc" inputMode="decimal" invalid={!!err('currentCtc')} {...register('currentCtc')} /></Field>
          <Field label="Expected CTC (₹ LPA)" htmlFor="expectedCtc" error={err('expectedCtc') && 'Enter a number in lakhs per annum'} hint="Optional"><Input id="expectedCtc" inputMode="decimal" invalid={!!err('expectedCtc')} {...register('expectedCtc')} /></Field>
        </div>
      )}
      {pro && <p className="mt-4 text-[12.5px] text-ink-500">Compensation details are used only to tailor your career report. They are never shared with employers without your consent.</p>}
      <StepActions index={1} onBack={() => onBack(getValues())} />
    </form>
  );
}

/* Step 3 */
export function PreferencesStep() {
  const { data, ready, save, go } = useStep(2);
  if (!ready) return <FormSkeleton />;
  return <PreferencesForm data={data} onDone={(v) => { save(v); go(3); }} onBack={(v) => { save(v); go(1); }} />;
}
function PreferencesForm({ data, onDone, onBack }: { data: Draft; onDone: (v: Draft) => void; onBack: (v: Draft) => void }) {
  const { register, handleSubmit, watch, setValue, getValues, formState: { errors } } = useForm<any>({
    resolver: zodResolver(STEPS[2].schema as any), mode: 'onTouched',
    defaultValues: { domains: data.domains ?? [], knowledgeLevel: data.knowledgeLevel ?? '', careerGoals: data.careerGoals ?? '', preferredIndustry: data.preferredIndustry ?? '', previousTraining: data.previousTraining ?? '' },
  });
  const err = (k: string) => (errors as any)[k]?.message as string | undefined;
  const domains: string[] = watch('domains') ?? [];
  return (
    <form onSubmit={handleSubmit(onDone)} noValidate>
      <StepHead index={2} title="Career preferences" description="Tell us which finance roles you are aiming for and where you stand today." />
      <fieldset>
        <legend className="mb-2 text-[13px] font-medium text-ink-900">Career domains of interest <span className="text-danger">*</span></legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {FINANCE_DOMAINS.map((d) => { const on = domains.includes(d); return (
            <button key={d} type="button" role="checkbox" aria-checked={on} onClick={() => setValue('domains', on ? domains.filter((x) => x !== d) : [...domains, d], { shouldValidate: true, shouldTouch: true })}
              className={cn('flex h-[42px] items-center gap-2.5 rounded-md border px-3 text-left text-[14px] transition-colors', on ? 'border-brand bg-brand-50 font-medium text-ink-900' : 'border-line-strong text-ink-700 hover:bg-surface')}>
              <span aria-hidden className={cn('flex h-4 w-4 shrink-0 items-center justify-center rounded-sm border', on ? 'border-ink-900 bg-ink-900 text-white' : 'border-ink-300 bg-white')}>{on && <Check className="h-3 w-3" strokeWidth={3} />}</span>{d}
            </button>
          ); })}
        </div>
        {err('domains') ? <p role="alert" className="mt-1.5 text-[12.5px] text-danger">{err('domains')}</p> : <p className="mt-1.5 text-[12.5px] text-ink-500">Select all that apply.</p>}
      </fieldset>
      <div className="mt-6 grid gap-x-4 gap-y-5 sm:grid-cols-2">
        <Field label="Current finance knowledge" htmlFor="knowledgeLevel" required error={err('knowledgeLevel')}>
          <Select id="knowledgeLevel" invalid={!!err('knowledgeLevel')} {...register('knowledgeLevel')}><option value="">Select level</option><option>Basic</option><option>Intermediate</option><option>Advanced</option></Select>
        </Field>
        <Field label="Preferred industry" htmlFor="preferredIndustry" hint="Optional"><Input id="preferredIndustry" {...register('preferredIndustry')} /></Field>
        <Field label="Career goal" htmlFor="careerGoals" hint="Optional. The role or change you are working towards." className="sm:col-span-2"><Textarea id="careerGoals" rows={3} maxLength={600} {...register('careerGoals')} /></Field>
        <Field label="Previous finance training" htmlFor="previousTraining" hint="Optional. Courses, certifications or self-study." className="sm:col-span-2"><Input id="previousTraining" {...register('previousTraining')} /></Field>
      </div>
      <StepActions index={2} onBack={() => onBack(getValues())} />
    </form>
  );
}

/* Step 4 */
export function ReviewStep() {
  const { data, ready, save, go } = useStep(3);
  if (!ready) return <FormSkeleton />;
  return <ReviewForm data={data} save={save} onBack={() => go(2)} />;
}

function Block({ title, edit, children }: { title: string; edit?: string; children: React.ReactNode }) {
  return (
    <section className="border-t border-line py-5 first:border-t-0 first:pt-0">
      <div className="mb-2.5 flex items-center justify-between"><h2 className="text-[14px] font-semibold text-ink-900">{title}</h2>{edit && <Link href={edit} className="text-[13px] font-medium text-ink-500 underline-offset-2 hover:text-ink-900 hover:underline">Edit</Link>}</div>
      {children}
    </section>
  );
}
function Rows({ items }: { items: [string, React.ReactNode][] }) {
  return <dl className="grid gap-x-8 gap-y-2 text-[13.5px] sm:grid-cols-2">{items.filter(([, v]) => v !== undefined && v !== '' && v !== null).map(([k, v]) => <div key={k} className="flex justify-between gap-4 sm:block"><dt className="text-ink-500 sm:text-[12.5px]">{k}</dt><dd className="min-w-0 break-words text-right text-ink-900 sm:text-left">{v}</dd></div>)}</dl>;
}

function ReviewForm({ data, save, onBack }: { data: Draft; save: (d: Draft) => Draft; onBack: () => void }) {
  const router = useRouter();
  const toast = useToast();
  const db = useDemo();
  const { refresh } = useSession();
  const settings = db?.settings ?? DEFAULT_SETTINGS;
  const a = settings.assessment;
  const fee = inr(settings.payment.assessmentFeePaise);
  const [submitting, setSubmitting] = React.useState(false);
  const [serverError, setServerError] = React.useState('');
  const { register, handleSubmit, formState: { errors } } = useForm<any>({ resolver: zodResolver(STEPS[3].schema as any), defaultValues: { terms: false, proctoring: false, trainingDisclosure: false, marketing: !!data.marketing } });
  const err = (k: string) => (errors as any)[k]?.message as string | undefined;
  const pro = isPro(data.candidateType);

  const submit = handleSubmit(async (v) => {
    setServerError('');
    const merged = save({ marketing: !!v.marketing });
    if (db?.students.some((s) => s.email.toLowerCase() === String(merged.email).trim().toLowerCase())) { setServerError('This email address is already registered. Sign in to continue to payment.'); return; }
    setSubmitting(true);
    const attr = readAttribution();
    const last = attr.last ?? attr.first;
    const flat = last ? Object.fromEntries(Object.entries(last).filter(([, x]) => typeof x === 'string' && x).map(([k, x]) => [k, String(x).slice(0, 500)])) : undefined;
    const payload = {
      personal: { name: merged.name, email: merged.email, phone: merged.phone, city: merged.city, state: merged.state },
      education: { candidateType: merged.candidateType, qualification: merged.qualification, college: merged.college || undefined, course: merged.course || undefined, graduationYear: merged.graduationYear ?? '', company: merged.company || undefined, designation: merged.designation || undefined, experienceYears: merged.experienceYears ?? '', currentCtc: merged.currentCtc ?? '', expectedCtc: merged.expectedCtc ?? '' },
      interest: { domains: merged.domains, careerGoals: merged.careerGoals || undefined, preferredIndustry: merged.preferredIndustry || undefined, knowledgeLevel: merged.knowledgeLevel, previousTraining: merged.previousTraining || undefined },
      consent: { terms: true, proctoring: true, trainingDisclosure: true, marketing: !!merged.marketing },
      attribution: flat,
    };
    const r = await api<{ candidateId: string; phone: string }>('/api/students/register', payload);
    if (!r.ok) { setSubmitting(false); setServerError(r.message); return; }
    registerStudent({
      id: r.data.candidateId, name: merged.name.trim(), email: merged.email.trim().toLowerCase(), phone: r.data.phone ?? normalizeIndianPhone(merged.phone)!, city: merged.city.trim(), state: merged.state,
      candidateType: merged.candidateType, qualification: merged.qualification, college: pro ? undefined : merged.college || undefined, course: pro ? undefined : merged.course || undefined, graduationYear: pro ? undefined : num(merged.graduationYear),
      company: pro ? merged.company || undefined : undefined, designation: pro ? merged.designation || undefined : undefined, experienceYears: pro ? num(merged.experienceYears) : undefined, currentCtc: pro ? num(merged.currentCtc) : undefined, expectedCtc: pro ? num(merged.expectedCtc) : undefined,
      domains: merged.domains, careerGoals: merged.careerGoals, preferredIndustry: merged.preferredIndustry, knowledgeLevel: merged.knowledgeLevel, previousTraining: merged.previousTraining,
      consents: { terms: true, proctoring: true, marketing: !!merged.marketing, employerSharing: false, trainingDisclosure: true, at: new Date().toISOString() },
      firstTouch: attr.first, lastTouch: last,
    });
    clearDraft();
    await refresh();
    toast({ tone: 'success', title: 'Registration saved', description: `Your Candidate ID is ${r.data.candidateId}.` });
    router.push('/checkout');
  });

  const consents: { k: string; l: React.ReactNode }[] = [
    { k: 'terms', l: <>I agree to the <a href="/terms" target="_blank" className="link">Terms of Use</a>, <a href="/privacy" target="_blank" className="link">Privacy Policy</a> and <a href="/refund-policy" target="_blank" className="link">Refund Policy</a>.</> },
    { k: 'proctoring', l: 'I consent to webcam, microphone and browser-activity monitoring during the assessment, and to review of flagged events by authorised staff.' },
    { k: 'trainingDisclosure', l: 'I understand that, based on my actual assessment performance, Finsckool may recommend optional paid training, and that I am under no obligation to enrol.' },
    { k: 'marketing', l: 'Optional: send me career updates and programme information on WhatsApp and email.' },
  ];

  return (
    <form onSubmit={submit} noValidate>
      <StepHead index={3} title="Review and payment" description="Check your details and the assessment terms before you pay." />
      {serverError && <Alert tone="error" className="mb-5">{serverError} <Link href="/login?next=/checkout" className="link font-medium">Sign in</Link></Alert>}

      <Block title="Your details" edit={stepPath(0)}>
        <Rows items={[['Name', data.name], ['Email', data.email], ['WhatsApp', `+91 ${normalizeIndianPhone(data.phone ?? '') ?? data.phone}`], ['Location', `${data.city}, ${data.state}`]]} />
      </Block>
      <Block title="Background and preferences" edit={stepPath(1)}>
        <Rows items={[['Profile', TYPE_LABEL[data.candidateType]], ['Highest qualification', data.qualification],
          ...(pro ? [['Company', data.company], ['Designation', data.designation], ['Experience', data.experienceYears !== '' && data.experienceYears != null ? `${data.experienceYears} years` : '']] as [string, React.ReactNode][]
            : [['College or university', data.college], ['Course', data.course], ['Graduation year', data.graduationYear]] as [string, React.ReactNode][]),
          ['Career domains', (data.domains ?? []).join(', ')], ['Knowledge level', data.knowledgeLevel]]} />
      </Block>

      <Block title="Assessment summary">
        <div className="overflow-hidden rounded-md border border-line">
          <dl className="grid grid-cols-2 divide-x divide-y divide-line text-[13.5px] sm:grid-cols-5 sm:divide-y-0 [&>div:nth-child(-n+2)]:border-t-0 [&>div:nth-child(odd)]:border-l-0 sm:[&>div:nth-child(odd)]:border-l sm:[&>div:first-child]:border-l-0">
            {([['Assessment fee', fee], ['Duration', `${a.durationMinutes} minutes`], ['Questions', String(a.totalQuestions)], ['Validity', `${a.accessHours} hours`], ['Attempts', a.maxAttempts === 1 ? 'Single attempt' : String(a.maxAttempts)]] as [string, string][]).map(([k, v]) => (
              <div key={k} className="px-3 py-2.5 last:col-span-2 sm:last:col-span-1"><dt className="text-[12px] text-ink-500">{k}</dt><dd className="tabular mt-0.5 font-medium text-ink-900">{v}</dd></div>
            ))}
          </dl>
        </div>
        <p className="mt-2.5 text-[13px] leading-relaxed text-ink-500">Access opens as soon as your payment is verified and stays open for {a.accessHours} hours, at any time of day. Once you start, you get the full {a.durationMinutes} minutes.</p>
      </Block>

      <Block title="Before you pay">
        <dl className="space-y-3 text-[13.5px] leading-relaxed">
          <div className="sm:grid sm:grid-cols-[150px_1fr] sm:gap-4"><dt className="font-medium text-ink-900">Device</dt><dd className="text-ink-700">Laptop or desktop with the latest Chrome or Edge, a working webcam and microphone, and a stable internet connection. The assessment does not run on phones.</dd></div>
          <div className="sm:grid sm:grid-cols-[150px_1fr] sm:gap-4"><dt className="font-medium text-ink-900">Examination rules</dt><dd className="text-ink-700">Take the test alone and stay in full screen. Do not switch tabs or applications, and do not copy or share questions. Answers are saved automatically.</dd></div>
          <div className="sm:grid sm:grid-cols-[150px_1fr] sm:gap-4"><dt className="font-medium text-ink-900">Proctoring and privacy</dt><dd className="text-ink-700">Webcam, microphone and browser activity are monitored during the test. Flagged events are reviewed by an authorised person and never fail a candidate automatically. Evidence is kept for {settings.privacy.evidenceRetentionDays} days.</dd></div>
          <div className="sm:grid sm:grid-cols-[150px_1fr] sm:gap-4"><dt className="font-medium text-ink-900">Refunds</dt><dd className="text-ink-700">Refundable within {settings.payment.refundWindowHours} hours of payment if you have not started the assessment. <a href="/refund-policy" target="_blank" className="link">Refund policy</a></dd></div>
          <div className="sm:grid sm:grid-cols-[150px_1fr] sm:gap-4"><dt className="font-medium text-ink-900">Results</dt><dd className="text-ink-700">Scores are calculated on the server from your answers. A high score does not guarantee employment, and scores are never adjusted to recommend training.</dd></div>
        </dl>
      </Block>

      <Block title="Consent">
        <fieldset className="space-y-3">
          <legend className="sr-only">Consent</legend>
          {consents.map(({ k, l }) => (
            <div key={k}>
              <label className="flex cursor-pointer items-start gap-3 text-[13.5px] leading-relaxed text-ink-700"><Checkbox className="mt-[3px]" aria-invalid={!!err(k)} {...register(k)} /><span>{l}</span></label>
              {err(k) && <p role="alert" className="ml-7 mt-1 text-[12.5px] text-danger">{err(k)}</p>}
            </div>
          ))}
        </fieldset>
      </Block>

      <div className="mt-2 flex flex-col-reverse gap-2.5 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-between">
        <Button variant="ghost" onClick={onBack} data-testid="step-back"><ArrowLeft className="h-4 w-4" />Back</Button>
        <div className="flex flex-col items-stretch gap-2 sm:flex-row sm:items-center sm:gap-3">
          {DEMO_MODE && <DemoBadge label="Demo: payment is simulated" className="self-center" />}
          <Button type="submit" variant="primary" size="lg" loading={submitting} data-testid="pay-continue"><Lock className="h-4 w-4" />Pay {fee} &amp; Continue</Button>
        </div>
      </div>
    </form>
  );
}
