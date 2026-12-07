'use client';
import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, ArrowRight, Info } from 'lucide-react';
import { Alert, Button, Card, CardBody, CardHeader, Checkbox, PageHeader, buttonClass } from '@/components/ui';
import { ReportLocked, StudentGate } from '@/components/assessment/student-bits';
import { journeyState } from '@/hooks/use-student';
import { EXAM_RULES } from '@/config/program';
import { fmtDateTime } from '@/lib/utils';

export default function Instructions() {
  const router = useRouter();
  const [read, setRead] = React.useState(false);
  return (
    <StudentGate>
      {({ db, student }) => {
        const state = journeyState(student);
        const a = db.settings.assessment;
        if (state === 'IN_PROGRESS') return <Alert tone="warning" title="You already have an assessment in progress"><Link href="/student/assessment/exam" className="font-semibold underline">Resume your assessment</Link></Alert>;
        if (state !== 'AVAILABLE') return <ReportLocked state={student.assessmentStatus === 'COMPLETED' ? 'COMPLETED' : state} />;
        return (
          <div className="mx-auto max-w-3xl space-y-6">
            <PageHeader eyebrow="Step 1 of 3" title="Examination instructions" description={`Read these carefully. Your access is valid until ${fmtDateTime(student.access?.expiry)}.`} />
            <Card>
              <CardHeader title="Before you begin" />
              <CardBody>
                <ul className="grid gap-3 text-sm sm:grid-cols-2">
                  {[[`${a.totalQuestions} multiple-choice questions`, `${a.totalMarks} marks`], [`${a.durationMinutes} minutes`, 'One continuous sitting'], [a.negativeMarking > 0 ? `${a.negativeMarking} mark deducted per wrong answer` : 'No negative marking', 'Unanswered questions score zero'], [`${a.maxAttempts} attempt only`, 'The timer cannot be paused']].map(([t, s]) => (
                    <li key={t} className="rounded-lg border border-line bg-surface/60 px-4 py-3"><p className="font-semibold text-ink-900">{t}</p><p className="text-[12.5px] text-ink-500">{s}</p></li>
                  ))}
                </ul>
              </CardBody>
            </Card>
            <Card>
              <CardHeader title="Rules" />
              <CardBody><ol className="space-y-3">{EXAM_RULES.map((r, i) => <li key={r} className="flex gap-3 text-sm leading-relaxed text-ink-700"><span className="tabular flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-ink-900 text-[11px] font-bold text-white">{i + 1}</span>{r}</li>)}</ol></CardBody>
            </Card>
            <Card>
              <CardHeader title="Using the examination screen" />
              <CardBody className="space-y-2 text-sm leading-relaxed text-ink-700">
                <p>Use <strong>Save and Next</strong> to move forward. <strong>Mark for Review</strong> flags a question so you can come back to it. <strong>Clear Response</strong> removes your answer.</p>
                <p>The question grid on the right shows your progress: green is answered, yellow is the current question, purple is marked for review and grey is unanswered.</p>
                {a.calculatorAllowed && <p>An on-screen calculator is available. Physical calculators, phones and notes are not permitted.</p>}
              </CardBody>
            </Card>
            <Alert tone="info" title="What happens next">
              <span className="flex gap-2"><Info className="mt-0.5 hidden h-4 w-4 shrink-0" />Next we check your browser, connection, webcam and microphone. We will explain why each permission is needed before your browser asks for it.</span>
            </Alert>
            <Card className="p-5">
              <label className="flex cursor-pointer items-start gap-3 text-sm text-ink-900"><Checkbox checked={read} onChange={(e) => setRead(e.target.checked)} data-testid="ack-instructions" className="mt-0.5" /><span>I have read and understood the instructions and rules above.</span></label>
              <div className="mt-5 flex flex-wrap justify-between gap-3">
                <Link href="/student/assessment" className={buttonClass('ghost', 'md')}><ArrowLeft className="h-4 w-4" />Back</Link>
                <Button variant="primary" size="lg" disabled={!read} onClick={() => router.push('/student/assessment/device-check')} data-testid="to-device-check">Continue to device check<ArrowRight className="h-4 w-4" /></Button>
              </div>
            </Card>
          </div>
        );
      }}
    </StudentGate>
  );
}
