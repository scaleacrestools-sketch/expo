'use client';
import Link from 'next/link';
import { CheckCircle2, Circle, GraduationCap, Info, PlayCircle } from 'lucide-react';
import { Alert, Card, CardBody, CardHeader, DemoBadge, EmptyState, KeyValue, PageHeader, Progress, StatusBadge, buttonClass } from '@/components/ui';
import { StudentGate } from '@/components/assessment/student-bits';
import { PROGRAM } from '@/config/program';
import { fmtDate } from '@/lib/utils';

export default function Learning() {
  return (
    <StudentGate>
      {({ db, student, reportReleased }) => {
        const e = db.enrollments.find((x) => x.studentId === student.id && x.status !== 'WITHDRAWN');
        const all = PROGRAM.months.flatMap((m) => m.items.map((it) => ({ month: m.n, item: it })));
        const doneCount = e ? Math.round((e.progressPct / 100) * all.length) : 0;
        return (
          <div className="space-y-6">
            <PageHeader title="My Learning" description={PROGRAM.name} actions={<DemoBadge label="LMS not connected" />} />
            {!e ? (
              <Card><EmptyState icon={GraduationCap} title="You are not enrolled in a programme" description={reportReleased ? 'Training is optional. If your report recommends it, you can discuss the programme with a counsellor before deciding.' : 'Complete your assessment first. Training is suggested only if your results show a gap.'} action={<Link href={reportReleased ? '/student/career-roadmap' : '/student/assessment'} className={buttonClass('dark', 'sm')}>{reportReleased ? 'See my roadmap' : 'Go to my assessment'}</Link>} /></Card>
            ) : (<>
              <Card>
                <CardHeader title="Programme progress" action={<StatusBadge status={e.status} />} />
                <CardBody>
                  <div className="flex items-center justify-between text-sm"><span className="text-ink-500">{doneCount} of {all.length} modules completed</span><span className="tabular font-semibold text-ink-900">{e.progressPct}%</span></div>
                  <Progress value={e.progressPct} tone="green" className="mt-2" label="Programme progress" />
                  <div className="mt-5"><KeyValue cols={3} items={[['Programme', e.program], ['Started', fmtDate(e.startedAt)], ['LMS sync', e.lmsSynced ? 'Synced' : 'Pending']]} /></div>
                </CardBody>
              </Card>
              <div className="grid gap-5 lg:grid-cols-3">
                {PROGRAM.months.map((mo) => (
                  <Card key={mo.n}>
                    <CardHeader title={`Month ${mo.n}`} description={mo.title} />
                    <ul className="divide-y divide-line">
                      {mo.items.map((it) => { const i = all.findIndex((x) => x.item === it); const done = i < doneCount, cur = i === doneCount; return (
                        <li key={it} className="flex items-center gap-3 px-5 py-2.5 text-[13.5px]">{done ? <CheckCircle2 className="h-4 w-4 shrink-0 text-success" /> : cur ? <PlayCircle className="h-4 w-4 shrink-0 text-brand-700" /> : <Circle className="h-4 w-4 shrink-0 text-ink-300" />}<span className={done ? 'text-ink-500 line-through decoration-ink-300' : cur ? 'font-semibold text-ink-900' : 'text-ink-700'}>{it}</span></li>
                      ); })}
                    </ul>
                  </Card>
                ))}
              </div>
              <Alert tone="info" title="Course content is delivered through the LMS"><span className="flex gap-2"><Info className="mt-0.5 hidden h-4 w-4" />In production, lessons open in the connected learning management system and progress syncs back here. This preview shows the programme structure and sample progress only.</span></Alert>
            </>)}
            <p className="text-[12.5px] text-ink-400">{PROGRAM.disclaimer}</p>
          </div>
        );
      }}
    </StudentGate>
  );
}
