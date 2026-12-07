'use client';
import * as React from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, ArrowRight, Check, Clock, Info, Lock, MonitorCheck, ShieldCheck } from 'lucide-react';
import { Alert, Button, Card, Checkbox, Field, Input, Select, Textarea, useToast } from '@/components/ui';
import { consentSchema, educationSchema, interestSchema, normalizeIndianPhone, personalSchema } from '@/features/students/validation';
import { DOMAINS, INDIAN_STATES } from '@/config/app';
import { DEFAULT_SETTINGS } from '@/config/defaults';
import { api, useSession } from '@/hooks/use-session';
import { useDemo } from '@/services/mock/store';
import { registerStudent } from '@/services/mock/actions';
import { readAttribution } from '@/features/students/attribution';
import { cn, inr } from '@/lib/utils';
import type { CandidateType } from '@/types';

const STEPS = ['Personal information', 'Education and experience', 'Career interest', 'Payment and consent'];
const SCHEMAS = [personalSchema, educationSchema, interestSchema, consentSchema] as const;
const QUALS = ['BCom', 'BBA', 'MBA Finance', 'CA', 'CA Inter', 'CFA Level 1 Candidate', 'CFA Level 2 Candidate', 'CFA Charterholder', 'BA Economics', 'BTech / BE', 'MCom', 'Other'];
const DRAFT = 'fsk_reg_draft';
const num = (v: unknown) => (v === '' || v == null ? undefined : Number(v));

export function RegisterClient() {
  const router = useRouter();
  const toast = useToast();
  const db = useDemo();
  const { refresh } = useSession();
  const settings = db?.settings ?? DEFAULT_SETTINGS;
  const [step, setStep] = React.useState(0);
  const [data, setData] = React.useState<Record<string, any>>({});
  const [submitting, setSubmitting] = React.useState(false);
  const [serverError, setServerError] = React.useState('');
  const form = useForm<any>({ resolver: zodResolver(SCHEMAS[step] as any), mode: 'onTouched', defaultValues: { domains: [], candidateType: '', state: '', qualification: '', knowledgeLevel: '' } });
  const { register, handleSubmit, formState: { errors }, watch, reset, getValues, setValue } = form;
  const err = (k: string) => (errors as any)[k]?.message as string | undefined;
  const type = watch('candidateType') as CandidateType | '';
  const domains: string[] = watch('domains') ?? [];

  // Restore an unfinished registration so a refresh does not lose progress.
  React.useEffect(() => {
    try { const d = JSON.parse(sessionStorage.getItem(DRAFT) || 'null'); if (d) { setData(d.data); setStep(Math.min(d.step, 3)); reset({ domains: [], ...d.data }); } } catch { /* ignore */ }
  }, [reset]);

  const persist = (d: Record<string, any>, s: number) => { try { sessionStorage.setItem(DRAFT, JSON.stringify({ data: d, step: s })); } catch { /* ignore */ } };

  const onNext = handleSubmit(async (values) => {
    const merged = { ...data, ...values };
    setData(merged); setServerError('');
    if (step < 3) { setStep(step + 1); persist(merged, step + 1); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }

    if (db?.students.some((s) => s.email.toLowerCase() === String(merged.email).trim().toLowerCase())) { setServerError('This email address is already registered. Please use Student Login.'); return; }
    setSubmitting(true);
    const attr = readAttribution();
    const payload = {
      personal: { name: merged.name, email: merged.email, phone: merged.phone, city: merged.city, state: merged.state },
      education: { candidateType: merged.candidateType, qualification: merged.qualification, college: merged.college || undefined, graduationYear: merged.graduationYear ?? '', company: merged.company || undefined, designation: merged.designation || undefined, experienceYears: merged.experienceYears ?? '', currentCtc: merged.currentCtc ?? '', expectedCtc: merged.expectedCtc ?? '' },
      interest: { domains: merged.domains, careerGoals: merged.careerGoals || undefined, preferredIndustry: merged.preferredIndustry || undefined, knowledgeLevel: merged.knowledgeLevel, previousTraining: merged.previousTraining || undefined },
      consent: { terms: true, proctoring: true, trainingDisclosure: true, marketing: !!merged.marketing },
    };
    const r = await api<{ candidateId: string; phone: string }>('/api/students/register', payload);
    if (!r.ok) { setSubmitting(false); setServerError(r.message); return; }
    registerStudent({
      id: r.data.candidateId, name: merged.name.trim(), email: merged.email.trim().toLowerCase(), phone: r.data.phone ?? normalizeIndianPhone(merged.phone)!, city: merged.city.trim(), state: merged.state,
      candidateType: merged.candidateType, qualification: merged.qualification, college: merged.college || undefined, graduationYear: num(merged.graduationYear),
      company: merged.company || undefined, designation: merged.designation || undefined, experienceYears: num(merged.experienceYears), currentCtc: num(merged.currentCtc), expectedCtc: num(merged.expectedCtc),
      domains: merged.domains, careerGoals: merged.careerGoals, preferredIndustry: merged.preferredIndustry, knowledgeLevel: merged.knowledgeLevel, previousTraining: merged.previousTraining,
      consents: { terms: true, proctoring: true, marketing: !!merged.marketing, employerSharing: false, trainingDisclosure: true, at: new Date().toISOString() },
      firstTouch: attr.first, lastTouch: attr.last ?? attr.first,
    });
    try { sessionStorage.removeItem(DRAFT); } catch { /* ignore */ }
    await refresh();
    toast({ tone: 'success', title: 'Registration saved', description: `Your Candidate ID is ${r.data.candidateId}.` });
    router.push('/checkout');
  });

  const back = () => { const merged = { ...data, ...getValues() }; setData(merged); setStep(step - 1); persist(merged, step - 1); };
  const a = settings.assessment;

  return (
    <div className="bg-surface py-10">
      <div className="container-page max-w-3xl">
        <p className="eyebrow text-brand-700">Finance Career Assessment</p>
        <h1 className="mt-1 text-[28px] font-bold">Create your candidate profile</h1>
        <ol className="mt-6 grid grid-cols-4 gap-2" aria-label="Registration progress">
          {STEPS.map((s, i) => (
            <li key={s} aria-current={i === step ? 'step' : undefined}>
              <div className={cn('h-1.5 rounded-full', i <= step ? 'bg-brand' : 'bg-line')} />
              <p className={cn('mt-2 hidden text-[12px] font-medium sm:block', i === step ? 'text-ink-900' : 'text-ink-400')}><span className="tabular mr-1">{i + 1}.</span>{s}</p>
            </li>
          ))}
        </ol>
        <p className="mt-3 text-sm font-semibold text-ink-900 sm:hidden">Step {step + 1} of 4: {STEPS[step]}</p>

        <Card className="mt-6 p-6 sm:p-8">
          <form onSubmit={onNext} noValidate className="space-y-5">
            {serverError && <Alert tone="error">{serverError}</Alert>}

            {step === 0 && (
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="Full name" htmlFor="name" required error={err('name')} className="sm:col-span-2"><Input id="name" autoComplete="name" invalid={!!err('name')} {...register('name')} /></Field>
                <Field label="Email address" htmlFor="email" required error={err('email')} hint="Your report and login code are sent here."><Input id="email" type="email" autoComplete="email" invalid={!!err('email')} {...register('email')} /></Field>
                <Field label="WhatsApp number" htmlFor="phone" required error={err('phone')} hint="10-digit Indian mobile number."><div className="flex"><span className="inline-flex items-center rounded-l-lg border border-r-0 border-line bg-surface px-3 text-sm text-ink-500">+91</span><Input id="phone" inputMode="tel" autoComplete="tel-national" className="rounded-l-none" invalid={!!err('phone')} {...register('phone')} /></div></Field>
                <Field label="City" htmlFor="city" required error={err('city')}><Input id="city" autoComplete="address-level2" invalid={!!err('city')} {...register('city')} /></Field>
                <Field label="State" htmlFor="state" required error={err('state')}><Select id="state" invalid={!!err('state')} {...register('state')}><option value="">Select state</option>{INDIAN_STATES.map((s) => <option key={s}>{s}</option>)}</Select></Field>
              </div>
            )}

            {step === 1 && (
              <div className="space-y-5">
                <Field label="Current status" required error={err('candidateType')}>
                  <div className="grid gap-2 sm:grid-cols-3" role="radiogroup" aria-label="Current status">
                    {([['STUDENT', 'Student'], ['FRESHER', 'Fresher'], ['WORKING_PROFESSIONAL', 'Working professional']] as const).map(([v, l]) => (
                      <label key={v} className={cn('flex cursor-pointer items-center gap-2.5 rounded-lg border px-3.5 py-3 text-sm font-medium transition', type === v ? 'border-ink bg-brand-50 text-ink-900' : 'border-line text-ink-700 hover:bg-surface')}>
                        <input type="radio" value={v} className="accent-[#2D2D2E]" {...register('candidateType')} />{l}
                      </label>
                    ))}
                  </div>
                </Field>
                {type && (
                  <div className="grid gap-5 sm:grid-cols-2">
                    <Field label="Highest qualification" htmlFor="qualification" required error={err('qualification')}><Select id="qualification" invalid={!!err('qualification')} {...register('qualification')}><option value="">Select qualification</option>{QUALS.map((q) => <option key={q}>{q}</option>)}</Select></Field>
                    <Field label={type === 'STUDENT' ? 'Expected graduation year' : 'Graduation year'} htmlFor="graduationYear" error={err('graduationYear')}><Input id="graduationYear" inputMode="numeric" placeholder="e.g. 2025" invalid={!!err('graduationYear')} {...register('graduationYear')} /></Field>
                    <Field label="College or university" htmlFor="college" required={type !== 'WORKING_PROFESSIONAL'} error={err('college')} className="sm:col-span-2"><Input id="college" invalid={!!err('college')} {...register('college')} /></Field>
                    {type === 'WORKING_PROFESSIONAL' && (<>
                      <Field label="Current company" htmlFor="company" required error={err('company')}><Input id="company" autoComplete="organization" invalid={!!err('company')} {...register('company')} /></Field>
                      <Field label="Current designation" htmlFor="designation" required error={err('designation')}><Input id="designation" autoComplete="organization-title" invalid={!!err('designation')} {...register('designation')} /></Field>
                      <Field label="Total work experience (years)" htmlFor="experienceYears" required error={err('experienceYears')}><Input id="experienceYears" inputMode="decimal" invalid={!!err('experienceYears')} {...register('experienceYears')} /></Field>
                      <Field label="Current CTC (₹ LPA)" htmlFor="currentCtc" error={err('currentCtc')} hint="Optional. Used only to personalise recommendations."><Input id="currentCtc" inputMode="decimal" invalid={!!err('currentCtc')} {...register('currentCtc')} /></Field>
                    </>)}
                    <Field label="Expected CTC (₹ LPA)" htmlFor="expectedCtc" error={err('expectedCtc')} hint="Optional."><Input id="expectedCtc" inputMode="decimal" invalid={!!err('expectedCtc')} {...register('expectedCtc')} /></Field>
                  </div>
                )}
              </div>
            )}

            {step === 2 && (
              <div className="space-y-5">
                <Field label="Which finance careers interest you?" required error={err('domains')} hint="Select all that apply.">
                  <div className="grid gap-2 sm:grid-cols-2">
                    {DOMAINS.map((d) => { const on = domains.includes(d); return (
                      <button key={d} type="button" role="checkbox" aria-checked={on} onClick={() => setValue('domains', on ? domains.filter((x) => x !== d) : [...domains, d], { shouldValidate: true, shouldTouch: true })}
                        className={cn('flex items-center justify-between rounded-lg border px-3.5 py-2.5 text-left text-sm font-medium transition', on ? 'border-ink bg-brand-50 text-ink-900' : 'border-line text-ink-700 hover:bg-surface')}>
                        {d}<span className={cn('flex h-4 w-4 items-center justify-center rounded border', on ? 'border-ink bg-ink text-white' : 'border-ink-300')}>{on && <Check className="h-3 w-3" />}</span>
                      </button>
                    ); })}
                  </div>
                </Field>
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="Existing finance knowledge" htmlFor="knowledgeLevel" required error={err('knowledgeLevel')}><Select id="knowledgeLevel" invalid={!!err('knowledgeLevel')} {...register('knowledgeLevel')}><option value="">Select level</option><option>Basic</option><option>Intermediate</option><option>Advanced</option></Select></Field>
                  <Field label="Preferred industry" htmlFor="preferredIndustry"><Input id="preferredIndustry" placeholder="e.g. Financial services, technology" {...register('preferredIndustry')} /></Field>
                </div>
                <Field label="Career goals" htmlFor="careerGoals" hint="What role or change are you working towards?"><Textarea id="careerGoals" maxLength={600} {...register('careerGoals')} /></Field>
                <Field label="Previous finance training" htmlFor="previousTraining" hint="Courses, certifications or self-study, if any."><Input id="previousTraining" {...register('previousTraining')} /></Field>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-6">
                <div className="grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-2">
                  {[['Assessment fee', inr(settings.payment.assessmentFeePaise)], ['Assessment duration', `${a.durationMinutes} minutes`], ['Number of questions', String(a.totalQuestions)], ['Attempts', a.maxAttempts === 1 ? 'Single attempt' : `${a.maxAttempts} attempts`], ['Access window', `${a.accessHours} hours from payment`], ['Candidate', `${data.name ?? ''}`]].map(([k, v]) => (
                    <div key={k} className="bg-white px-4 py-3"><p className="text-xs text-ink-400">{k}</p><p className="mt-0.5 text-sm font-semibold text-ink-900">{v}</p></div>
                  ))}
                </div>
                <div className="grid gap-3 sm:grid-cols-3">
                  {[{ icon: MonitorCheck, t: 'Device requirements', d: 'Laptop or desktop, latest Chrome or Edge, working webcam and microphone, stable internet.' }, { icon: ShieldCheck, t: 'Proctoring and privacy', d: `Webcam, microphone and browser activity are monitored during the test. Evidence is kept for ${settings.privacy.evidenceRetentionDays} days and seen only by authorised reviewers.` }, { icon: Clock, t: 'Refund terms', d: `Refundable within ${settings.payment.refundWindowHours} hours of payment if you have not started the assessment.` }].map((x) => (
                    <div key={x.t} className="rounded-lg border border-line p-4"><x.icon className="h-4 w-4 text-ink" aria-hidden /><p className="mt-2 text-[13px] font-semibold text-ink-900">{x.t}</p><p className="mt-1 text-[12.5px] leading-relaxed text-ink-500">{x.d}</p></div>
                  ))}
                </div>
                <fieldset className="space-y-3">
                  <legend className="mb-1 text-sm font-semibold text-ink-900">Your consent</legend>
                  {[
                    { k: 'terms', l: <>I agree to the <a href="/terms" target="_blank" className="font-medium underline">Terms of Use</a>, <a href="/privacy" target="_blank" className="font-medium underline">Privacy Policy</a> and <a href="/refund-policy" target="_blank" className="font-medium underline">Refund Policy</a>.</> },
                    { k: 'proctoring', l: 'I consent to webcam, microphone and browser-activity monitoring during the assessment for exam integrity, and to review of flagged events by authorised staff.' },
                    { k: 'trainingDisclosure', l: 'I understand that, based on my actual assessment performance, Finsckool may recommend optional paid training, and that I am under no obligation to enrol.' },
                    { k: 'marketing', l: 'Optional: send me career updates and programme information on WhatsApp and email.' },
                  ].map(({ k, l }) => (
                    <div key={k}>
                      <label className="flex cursor-pointer items-start gap-3 text-[13.5px] leading-relaxed text-ink-700"><Checkbox className="mt-0.5" {...register(k)} /><span>{l}</span></label>
                      {err(k) && <p role="alert" className="ml-7 mt-1 text-xs text-danger">{err(k)}</p>}
                    </div>
                  ))}
                </fieldset>
                <p className="flex items-start gap-2 text-[12.5px] text-ink-500"><Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />A high score does not guarantee employment. Scores are calculated on the server from your answers and are never adjusted to recommend training.</p>
              </div>
            )}

            <div className="flex items-center justify-between border-t border-line pt-5">
              {step > 0 ? <Button variant="ghost" onClick={back}><ArrowLeft className="h-4 w-4" />Back</Button> : <span />}
              <Button type="submit" variant={step === 3 ? 'primary' : 'dark'} loading={submitting}>
                {step === 3 ? <><Lock className="h-4 w-4" />Continue to payment</> : <>Continue<ArrowRight className="h-4 w-4" /></>}
              </Button>
            </div>
          </form>
        </Card>
        <p className="mt-4 text-center text-[13px] text-ink-500">Already registered? <a href="/login" className="font-semibold text-ink underline-offset-2 hover:underline">Student login</a></p>
      </div>
    </div>
  );
}
