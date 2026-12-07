'use client';
import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import { Alert, Button, Checkbox, DefList, Section, buttonClass } from '@/components/ui';
import { Locked, StepHeader, StudentGate } from '@/components/student/bits';
import { journeyState } from '@/hooks/use-student';
import { audienceOf } from '@/features/assessments/client';
import { fmtDateTime } from '@/lib/utils';

const ACKS: [string, string][] = [
  ['ack-instructions', 'I have read and understood the examination instructions and the marking scheme.'],
  ['ack-conduct', 'I will take the assessment myself, without help from another person, device or material.'],
  ['ack-technical', 'I am on a laptop or desktop with a working webcam, microphone and a stable connection, and I understand this is my only attempt.'],
];

function Rules({ items }: { items: string[] }) {
  return <ul className="space-y-1.5">{items.map((x) => <li key={x} className="flex gap-2.5 text-[13.5px] leading-relaxed text-ink-700"><span className="mt-[9px] h-1 w-1 shrink-0 rounded-full bg-ink-400" aria-hidden />{x}</li>)}</ul>;
}

export default function Instructions() {
  const router = useRouter();
  const [ack, setAck] = React.useState<Record<string, boolean>>({});
  return (
    <StudentGate>
      {({ db, student }) => {
        const state = journeyState(student);
        const a = db.settings.assessment;
        const p = db.settings.proctoring;
        if (state === 'IN_PROGRESS') return <Alert tone="warning" title="You already have an assessment in progress"><Link href="/student/assessment/exam" className="link">Resume your assessment</Link></Alert>;
        if (state !== 'AVAILABLE') return <Locked state={student.assessmentStatus === 'COMPLETED' ? 'COMPLETED' : state} />;
        const subjects = db.blueprints.find((b) => b.audience === audienceOf(student))?.subjects.filter((s) => s.count > 0) ?? [];
        const all = ACKS.every(([k]) => ack[k]);
        return (
          <div className="mx-auto max-w-[920px]">
            <StepHeader step={1} title="Examination instructions" description={`Read each section before you continue. Your access is valid until ${fmtDateTime(student.access?.expiry)}.`} />
            <div className="grid gap-5 md:grid-cols-2">
              <Section title="Examination">
                <DefList items={[['Examination', a.name], ['Questions', <span key="q" className="tabular">{a.totalQuestions}</span>], ['Total marks', <span key="m" className="tabular">{a.totalMarks}</span>], ['Duration', <span key="d" className="tabular">{a.durationMinutes} minutes</span>], ['Attempts', <span key="t" className="tabular">{a.maxAttempts}</span>]]} />
              </Section>
              <Section title="Subject distribution" flush>
                <table className="w-full"><tbody>{subjects.map((s) => <tr key={s.subject} className="border-b border-line last:border-0"><td className="td text-ink-900">{s.subject}</td><td className="td tabular whitespace-nowrap text-right">{s.count} questions</td></tr>)}</tbody></table>
              </Section>
            </div>
            <div className="mt-5 space-y-5">
              <Section title="Marking scheme">
                <Rules items={[`Each question carries ${a.marksPerQuestion} marks and has one correct option.`, a.negativeMarking > 0 ? `${a.negativeMarking} mark is deducted for each incorrect answer.` : 'There is no negative marking. An incorrect answer scores zero.', 'Unanswered questions score zero.', 'Scoring happens on the server after submission. Scores are not adjusted.']} />
              </Section>
              <div className="grid gap-5 md:grid-cols-2">
                <Section title="Allowed">
                  <Rules items={[...(a.calculatorAllowed ? ['The on-screen calculator in the examination window.'] : []), 'Blank paper and a pen for rough work.', 'Mark for Review, Clear Response and free movement between questions.']} />
                </Section>
                <Section title="Prohibited">
                  <Rules items={['Phones, second screens, physical calculators, notes and books.', 'Help from another person, in the room or remotely.', 'Switching tabs, windows or applications, or leaving full screen.', 'Copying, recording or sharing the questions.']} />
                </Section>
              </div>
              <Section title="Security and proctoring">
                <Rules items={[`${p.requireWebcam ? 'Your webcam stays on and your face must remain visible. ' : ''}${p.requireMic ? 'Your microphone stays connected.' : ''}`.trim() || 'Browser events are monitored during the attempt.', 'Tab switches, loss of window focus, leaving full screen, copy and paste attempts and camera or microphone disconnection are logged with a timestamp.', `You see a warning when an event is recorded. After ${p.flagAfter} events the attempt is flagged for review by a person.`, 'A flag is a signal for review, not proof of malpractice. You can appeal any decision.', 'Browser monitoring cannot see other devices and cannot block screenshots or screen recording. Production examinations additionally run inside Safe Exam Browser.']} />
              </Section>
              <div className="grid gap-5 md:grid-cols-2">
                <Section title="Technical requirements">
                  <Rules items={['Laptop or desktop. Phones and tablets are not supported for the examination.', 'Latest Chrome, Edge or Firefox.', 'Working webcam and microphone.', 'Stable internet connection. Answers are kept on your device if the connection drops and sync when it returns.']} />
                </Section>
                <Section title="Submission">
                  <Rules items={['The timer starts on the server when you click Start and cannot be paused.', 'Answers save automatically as you move between questions.', 'You can submit at any time. You are shown the count of unanswered questions first.', 'When the time ends your answers are submitted automatically.', 'A submitted attempt cannot be reopened.']} />
                </Section>
              </div>
              <div className="panel p-4">
                <p className="panel-title">Acknowledgement</p>
                <div className="mt-3 space-y-2.5">
                  {ACKS.map(([k, label]) => <label key={k} className="flex cursor-pointer items-start gap-3 text-[13.5px] leading-relaxed text-ink-900"><Checkbox checked={!!ack[k]} onChange={(e) => setAck((x) => ({ ...x, [k]: e.target.checked }))} data-testid={k} className="mt-0.5" /><span>{label}</span></label>)}
                </div>
                <p className="mt-3 text-[12.5px] text-ink-500">Next: a check of your browser, connection, webcam and microphone. Each permission is explained before your browser asks for it.</p>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
                  <Link href="/student/assessment" className={buttonClass('ghost', 'md')}>Back</Link>
                  <Button variant="primary" size="lg" disabled={!all} onClick={() => router.push('/student/assessment/device-check')} data-testid="to-device-check">Continue to Device Check<ArrowRight className="h-4 w-4" /></Button>
                </div>
              </div>
            </div>
          </div>
        );
      }}
    </StudentGate>
  );
}
