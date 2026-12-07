'use client';
import * as React from 'react';
import Link from 'next/link';
import { Building2, ExternalLink, Pencil, Plus } from 'lucide-react';
import { Alert, Badge, Button, Card, Dialog, Field, Input, PageHeader, PageSkeleton, SampleDataNote, Select, StatCard, StatusBadge, useToast } from '@/components/ui';
import { DataTable, type Column } from '@/components/ui/data-table';
import { useActor } from '@/hooks/use-session';
import { useDemo } from '@/services/mock/store';
import { saveCompany } from '@/services/mock/actions-org';
import type { Company } from '@/types';

const STATUSES: Company['status'][] = ['PROSPECT', 'IN_DISCUSSION', 'ACTIVE', 'INACTIVE'];
const STATUS_LABEL: Record<Company['status'], string> = { PROSPECT: 'Prospect', IN_DISCUSSION: 'In discussion', ACTIVE: 'Active', INACTIVE: 'Inactive' };
const INDUSTRIES = ['Investment Banking', 'Equity Research', 'Valuation and Advisory', 'Asset Management', 'Private Equity', 'Corporate Finance', 'Financial Services', 'Other'];
type Draft = Omit<Company, 'id' | 'sample'> & { id?: string };
const blank: Draft = { name: '', industry: INDUSTRIES[0], website: '', hrName: '', email: '', phone: '', status: 'PROSPECT' };

export default function CompaniesPage() {
  const db = useDemo();
  const actor = useActor();
  const toast = useToast();
  const [draft, setDraft] = React.useState<Draft | null>(null);
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [view, setView] = React.useState<string | null>(null);
  if (!db) return <PageSkeleton />;

  const jobsOf = (id: string) => db.jobs.filter((j) => j.companyId === id);
  const openRoles = (id: string) => jobsOf(id).filter((j) => j.status === 'OPEN').length;
  const viewing = view ? db.companies.find((c) => c.id === view) : undefined;

  const save = () => {
    if (!draft) return;
    const e: Record<string, string> = {};
    if (draft.name.trim().length < 2) e.name = 'Enter the company name.';
    if (draft.hrName.trim().length < 2) e.hrName = 'Enter the HR contact name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email.trim())) e.email = 'Enter a valid email address.';
    if (draft.phone && !/^[0-9+\-\s]{7,16}$/.test(draft.phone.trim())) e.phone = 'Enter a valid phone number.';
    if (draft.website && !/^https?:\/\/[^\s]+\.[^\s]+$/i.test(draft.website.trim())) e.website = 'Start with https://';
    setErrors(e); if (Object.keys(e).length) return;
    saveCompany({ ...draft, name: draft.name.trim(), hrName: draft.hrName.trim(), email: draft.email.trim().toLowerCase(), phone: draft.phone.trim(), website: draft.website.trim() }, actor);
    toast({ tone: 'success', title: draft.id ? 'Company updated' : 'Company added', description: draft.name });
    setDraft(null);
  };

  const columns: Column<Company>[] = [
    { key: 'name', header: 'Company', sort: (c) => c.name, cell: (c) => (
      <div className="flex items-center gap-2.5"><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-surface text-ink-500"><Building2 className="h-4 w-4" /></span>
        <div><p className="font-medium text-ink-900">{c.name}</p><p className="text-xs text-ink-400">{c.sample ? 'Sample company, not a verified partner' : 'Added in this preview'}</p></div></div>) },
    { key: 'industry', header: 'Industry', sort: (c) => c.industry, cell: (c) => c.industry },
    { key: 'hr', header: 'HR contact', sort: (c) => c.hrName, csv: (c) => `${c.hrName} <${c.email}>`, cell: (c) => <div><p className="text-ink-900">{c.hrName}</p><p className="text-xs text-ink-400">{c.email}</p></div> },
    { key: 'phone', header: 'Phone', csv: (c) => c.phone, cell: (c) => <span className="tabular">{c.phone || '-'}</span> },
    { key: 'status', header: 'Partnership status', sort: (c) => c.status, cell: (c) => <StatusBadge status={c.status} /> },
    { key: 'roles', header: 'Open roles', align: 'right', sort: (c) => openRoles(c.id), cell: (c) => <span>{openRoles(c.id)} <span className="text-ink-400">of {jobsOf(c.id).length}</span></span> },
    { key: 'actions', header: '', cell: (c) => <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); setErrors({}); setDraft({ ...c }); }} aria-label={`Edit ${c.name}`}><Pencil className="h-3.5 w-3.5" />Edit</Button> },
  ];

  return (
    <div>
      <PageHeader title="Companies and Employers" description="Hiring organisations the placement team is working with, their contacts and open roles."
        actions={<Button variant="primary" onClick={() => { setErrors({}); setDraft({ ...blank }); }}><Plus className="h-4 w-4" />Add company</Button>} />
      <Alert tone="warning" className="mb-5" title="Sample companies only">The companies listed here are fictional records created for this preview. They are not verified Finsckool hiring partners and must not be presented as such. Replace them with real, consented employer records before launch.</Alert>
      <div className="mb-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Companies" value={db.companies.length} icon={Building2} />
        <StatCard label="Active" value={db.companies.filter((c) => c.status === 'ACTIVE').length} tone="green" icon={Building2} />
        <StatCard label="In discussion" value={db.companies.filter((c) => c.status === 'IN_DISCUSSION').length} tone="blue" icon={Building2} />
        <StatCard label="Open roles" value={db.jobs.filter((j) => j.status === 'OPEN').length} tone="brand" icon={Building2} hint="Across all companies" />
      </div>
      <Card>
        <DataTable rows={db.companies} columns={columns} rowKey={(c) => c.id} search={(c) => `${c.name} ${c.industry} ${c.hrName} ${c.email}`} searchPlaceholder="Search companies or contacts"
          filters={[{ key: 'status', label: 'Status', options: STATUSES.map((s) => ({ value: s, label: STATUS_LABEL[s] })), get: (c) => c.status }, { key: 'industry', label: 'Industry', options: [...new Set(db.companies.map((c) => c.industry))].map((i) => ({ value: i, label: i })), get: (c) => c.industry }]}
          exportName="finsckool-companies" onRowClick={(c) => setView(c.id)} emptyTitle="No companies yet" />
      </Card>
      <SampleDataNote className="mt-3" />

      <Dialog open={!!viewing} onClose={() => setView(null)} title={viewing?.name ?? ''} description={viewing ? `${viewing.industry} · ${STATUS_LABEL[viewing.status]}` : undefined} size="lg"
        footer={<><Button variant="outline" onClick={() => setView(null)}>Close</Button><Link href="/admin/placements" className="rounded-lg bg-ink px-4 py-2 text-sm font-medium text-white hover:bg-ink-900">Manage openings</Link></>}>
        {viewing && (
          <div className="space-y-5">
            {viewing.sample && <Badge tone="amber">Sample company, not a verified partner</Badge>}
            <dl className="grid gap-4 text-sm sm:grid-cols-2">
              <div><dt className="text-xs text-ink-400">HR contact</dt><dd className="mt-0.5 font-medium text-ink-900">{viewing.hrName}</dd></div>
              <div><dt className="text-xs text-ink-400">Email</dt><dd className="mt-0.5 font-medium text-ink-900">{viewing.email}</dd></div>
              <div><dt className="text-xs text-ink-400">Phone</dt><dd className="tabular mt-0.5 font-medium text-ink-900">{viewing.phone || '-'}</dd></div>
              <div><dt className="text-xs text-ink-400">Website</dt><dd className="mt-0.5 font-medium text-ink-900">{viewing.website ? <a className="inline-flex items-center gap-1 underline" href={viewing.website} target="_blank" rel="noopener noreferrer nofollow">{viewing.website}<ExternalLink className="h-3 w-3" /></a> : '-'}</dd></div>
            </dl>
            <div>
              <p className="text-[13px] font-semibold text-ink-900">Roles</p>
              {jobsOf(viewing.id).length ? (
                <ul className="mt-2 divide-y divide-line rounded-lg border border-line">
                  {jobsOf(viewing.id).map((j) => <li key={j.id} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5 text-sm"><div><p className="font-medium text-ink-900">{j.title}</p><p className="text-xs text-ink-400">{j.location} · {db.applications.filter((a) => a.jobId === j.id).length} candidate(s) in pipeline</p></div><StatusBadge status={j.status} /></li>)}
                </ul>
              ) : <p className="mt-2 text-[13px] text-ink-500">No roles have been added for this company.</p>}
            </div>
          </div>
        )}
      </Dialog>

      <Dialog open={!!draft} onClose={() => setDraft(null)} title={draft?.id ? 'Edit company' : 'Add company'} description="Only add employers who have agreed to be listed." size="lg"
        footer={<><Button variant="outline" onClick={() => setDraft(null)}>Cancel</Button><Button variant="dark" onClick={save}>Save company</Button></>}>
        {draft && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Company name" required error={errors.name} htmlFor="co-name"><Input id="co-name" value={draft.name} invalid={!!errors.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} /></Field>
            <Field label="Industry" htmlFor="co-ind"><Select id="co-ind" value={draft.industry} onChange={(e) => setDraft({ ...draft, industry: e.target.value })}>{[...new Set([...INDUSTRIES, draft.industry])].map((i) => <option key={i}>{i}</option>)}</Select></Field>
            <Field label="Company website" error={errors.website} htmlFor="co-web"><Input id="co-web" placeholder="https://" value={draft.website} invalid={!!errors.website} onChange={(e) => setDraft({ ...draft, website: e.target.value })} /></Field>
            <Field label="Partnership status" htmlFor="co-status"><Select id="co-status" value={draft.status} onChange={(e) => setDraft({ ...draft, status: e.target.value as Company['status'] })}>{STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}</Select></Field>
            <Field label="HR contact" required error={errors.hrName} htmlFor="co-hr"><Input id="co-hr" value={draft.hrName} invalid={!!errors.hrName} onChange={(e) => setDraft({ ...draft, hrName: e.target.value })} /></Field>
            <Field label="Email" required error={errors.email} htmlFor="co-email"><Input id="co-email" type="email" value={draft.email} invalid={!!errors.email} onChange={(e) => setDraft({ ...draft, email: e.target.value })} /></Field>
            <Field label="Phone" error={errors.phone} htmlFor="co-phone"><Input id="co-phone" inputMode="tel" value={draft.phone} invalid={!!errors.phone} onChange={(e) => setDraft({ ...draft, phone: e.target.value })} /></Field>
          </div>
        )}
      </Dialog>
    </div>
  );
}
