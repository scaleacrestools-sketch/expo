'use client';
import Link from 'next/link';
import { FolderKanban } from 'lucide-react';
import { Card, EmptyState, PageHeader, SampleDataNote, StatusBadge, buttonClass } from '@/components/ui';
import { StudentGate } from '@/components/assessment/student-bits';
import { fmtDate } from '@/lib/utils';

export default function Projects() {
  return (
    <StudentGate>
      {({ db, student }) => {
        const mine = db.projects.filter((p) => p.studentId === student.id);
        return (
          <div className="space-y-6">
            <PageHeader title="Projects" description="Practical assignments that build your finance portfolio." />
            {mine.length === 0 ? (
              <Card><EmptyState icon={FolderKanban} title="No projects assigned yet" description="Projects such as financial models, equity research notes and valuation reports are assigned during the training programme or as a practical assignment before placement screening." action={<Link href="/student/career-roadmap" className={buttonClass('dark', 'sm')}>See my roadmap</Link>} /></Card>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {mine.map((p) => (
                  <Card key={p.id} className="p-5">
                    <div className="flex items-start justify-between gap-3"><div><p className="text-[12px] font-semibold uppercase tracking-wider text-brand-700">{p.type}</p><p className="mt-1 font-display text-[15px] font-bold text-ink-900">{p.title}</p></div><StatusBadge status={p.status} /></div>
                    <dl className="mt-4 flex gap-8 text-[13px]"><div><dt className="text-ink-500">Due</dt><dd className="font-medium text-ink-900">{fmtDate(p.dueAt)}</dd></div><div><dt className="text-ink-500">Review score</dt><dd className="tabular font-medium text-ink-900">{p.score != null ? `${p.score}/100` : 'Not reviewed yet'}</dd></div></dl>
                  </Card>
                ))}
              </div>
            )}
            {mine.some(() => student.sample) && <SampleDataNote />}
          </div>
        );
      }}
    </StudentGate>
  );
}
