'use client';
import * as React from 'react';
import { Card, CardBody, CardHeader, Button, Checkbox, Field, Input, KeyValue, PageHeader, Select, Switch, Textarea, useToast } from '@/components/ui';
import { StudentGate } from '@/components/assessment/student-bits';
import { DOMAINS, INDIAN_STATES } from '@/config/app';
import { normalizeIndianPhone } from '@/features/students/validation';
import { updateStudent } from '@/services/mock/actions';
import { fmtDateTime, titleCase } from '@/lib/utils';
import type { Student } from '@/types';

function ProfileForm({ student }: { student: Student }) {
  const toast = useToast();
  const actor = { name: student.name, role: 'Student' };
  const [f, setF] = React.useState({ name: student.name, phone: student.phone, city: student.city, state: student.state, qualification: student.qualification, college: student.college ?? '', company: student.company ?? '', designation: student.designation ?? '', currentCtc: student.currentCtc?.toString() ?? '', expectedCtc: student.expectedCtc?.toString() ?? '', careerGoals: student.careerGoals ?? '', domains: student.domains });
  const [err, setErr] = React.useState<Record<string, string>>({});
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setF((x) => ({ ...x, [k]: e.target.value }));
  const pro = student.candidateType === 'WORKING_PROFESSIONAL';
  const save = () => {
    const e: Record<string, string> = {};
    if (f.name.trim().length < 2) e.name = 'Enter your full name';
    const phone = normalizeIndianPhone(f.phone); if (!phone) e.phone = 'Enter a valid 10-digit Indian mobile number';
    if (f.city.trim().length < 2) e.city = 'Enter your city';
    if (!f.domains.length) e.domains = 'Select at least one domain';
    const num = (v: string, k: string) => { if (v === '') return undefined; const n = Number(v); if (!Number.isFinite(n) || n < 0 || n > 500) { e[k] = 'Enter a value in LPA between 0 and 500'; return undefined; } return n; };
    const currentCtc = num(f.currentCtc, 'currentCtc'), expectedCtc = num(f.expectedCtc, 'expectedCtc');
    setErr(e); if (Object.keys(e).length) return;
    updateStudent(student.id, { name: f.name.trim(), phone: phone!, city: f.city.trim(), state: f.state, qualification: f.qualification.trim(), college: f.college.trim() || undefined, company: f.company.trim() || undefined, designation: f.designation.trim() || undefined, currentCtc, expectedCtc, careerGoals: f.careerGoals.trim() || undefined, domains: f.domains }, actor, 'PROFILE_UPDATED_BY_CANDIDATE');
    toast({ tone: 'success', title: 'Profile saved' });
  };
  return (
    <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
      <Card>
        <CardHeader title="Personal and career details" description="Used to personalise your report and recommendations." />
        <CardBody className="grid gap-4 sm:grid-cols-2">
          <Field label="Full name" required error={err.name} htmlFor="name"><Input id="name" value={f.name} onChange={set('name')} invalid={!!err.name} autoComplete="name" /></Field>
          <Field label="Email" hint="Contact support to change your login email." htmlFor="email"><Input id="email" value={student.email} disabled readOnly /></Field>
          <Field label="WhatsApp number" required error={err.phone} htmlFor="phone"><Input id="phone" value={f.phone} onChange={set('phone')} invalid={!!err.phone} inputMode="tel" autoComplete="tel" /></Field>
          <Field label="City" required error={err.city} htmlFor="city"><Input id="city" value={f.city} onChange={set('city')} invalid={!!err.city} /></Field>
          <Field label="State" htmlFor="state"><Select id="state" value={f.state} onChange={set('state')}>{INDIAN_STATES.map((s) => <option key={s}>{s}</option>)}</Select></Field>
          <Field label="Highest qualification" htmlFor="qual"><Input id="qual" value={f.qualification} onChange={set('qualification')} /></Field>
          {pro ? (<>
            <Field label="Current company" htmlFor="company"><Input id="company" value={f.company} onChange={set('company')} /></Field>
            <Field label="Designation" htmlFor="designation"><Input id="designation" value={f.designation} onChange={set('designation')} /></Field>
            <Field label="Current CTC (LPA)" hint="Optional" error={err.currentCtc} htmlFor="cctc"><Input id="cctc" value={f.currentCtc} onChange={set('currentCtc')} inputMode="decimal" invalid={!!err.currentCtc} /></Field>
          </>) : <Field label="College or university" htmlFor="college"><Input id="college" value={f.college} onChange={set('college')} /></Field>}
          <Field label="Expected CTC (LPA)" hint="Optional" error={err.expectedCtc} htmlFor="ectc"><Input id="ectc" value={f.expectedCtc} onChange={set('expectedCtc')} inputMode="decimal" invalid={!!err.expectedCtc} /></Field>
          <div className="sm:col-span-2">
            <p className="text-[13px] font-medium text-ink-900">Finance domains of interest</p>
            <div className="mt-2 grid gap-2 sm:grid-cols-3">{DOMAINS.map((d) => <label key={d} className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-line px-3 py-2 text-[13.5px] text-ink-700"><Checkbox checked={f.domains.includes(d)} onChange={(e) => setF((x) => ({ ...x, domains: e.target.checked ? [...x.domains, d] : x.domains.filter((y) => y !== d) }))} />{d}</label>)}</div>
            {err.domains && <p className="field-error mt-1">{err.domains}</p>}
          </div>
          <Field label="Career goals" className="sm:col-span-2" htmlFor="goals"><Textarea id="goals" rows={3} value={f.careerGoals} onChange={set('careerGoals')} maxLength={600} /></Field>
          <div className="sm:col-span-2"><Button variant="primary" onClick={save} data-testid="save-profile">Save changes</Button></div>
        </CardBody>
      </Card>
      <div className="space-y-6">
        <Card>
          <CardHeader title="Account" />
          <CardBody><KeyValue cols={1} items={[['Candidate ID', <span key="i" className="tabular">{student.id}</span>], ['Candidate type', titleCase(student.candidateType)], ['Registered', fmtDateTime(student.createdAt)]]} /></CardBody>
        </Card>
        <Card>
          <CardHeader title="Consents and privacy" description="You can change these at any time." />
          <CardBody className="space-y-4">
            {([['marketing', 'Marketing messages', 'Offers and programme updates on WhatsApp and email. Assessment messages are sent regardless.'], ['employerSharing', 'Share profile with employers', 'Only for openings you express interest in.']] as const).map(([k, label, hint]) => (
              <div key={k} className="flex items-start justify-between gap-4"><div><p className="text-sm font-medium text-ink-900">{label}</p><p className="text-[12.5px] text-ink-500">{hint}</p></div><Switch checked={student.consents[k]} label={label} onChange={(v) => { updateStudent(student.id, { consents: { ...student.consents, [k]: v } }, actor, `CONSENT_${k.toUpperCase()}_${v ? 'GIVEN' : 'WITHDRAWN'}`); toast({ tone: 'info', title: `${label}: ${v ? 'on' : 'off'}` }); }} /></div>
            ))}
            <p className="border-t border-line pt-3 text-[12.5px] leading-relaxed text-ink-500">Terms and proctoring consent were recorded on {fmtDateTime(student.consents.at)}. To request a copy or deletion of your data, contact support.</p>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}

export default function Profile() {
  return <StudentGate>{({ student }) => (<div className="space-y-6"><PageHeader title="Profile" description="Keep your details up to date." /><ProfileForm key={student.id} student={student} /></div>)}</StudentGate>;
}
