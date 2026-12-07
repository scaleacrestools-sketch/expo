'use client';
import * as React from 'react';
import { LifeBuoy, Mail, ShieldAlert } from 'lucide-react';
import { Alert, Button, Card, CardBody, CardHeader, Field, PageHeader, Select, StatusBadge, Textarea, useToast } from '@/components/ui';
import { StudentGate } from '@/components/assessment/student-bits';
import { addNote, submitAppeal } from '@/services/mock/actions';
import { fmtDateTime } from '@/lib/utils';
import type { DemoDB, Student } from '@/types';

const FAQS: [string, string][] = [
  ['When does my 24-hour access start?', 'The moment your payment is verified by the server. The exact start and expiry times are shown on your dashboard and in your confirmation message.'],
  ['What if I start just before my access expires?', 'If you start before the expiry time, you get the full examination duration. The timer then runs on the server until it ends.'],
  ['My internet dropped during the test. What happens?', 'Your answers are saved on your device and sync when you reconnect. The timer keeps running. If a verified technical failure stopped you from finishing, request a reassessment below.'],
  ['Why is my attempt under review?', 'Security events such as switching tabs or leaving full screen were recorded. A reviewer checks the attempt before the report is released. A flag is a signal for review, not a finding of malpractice.'],
  ['Can I retake the assessment?', 'Each candidate has one attempt. A reassessment can be granted by an administrator for verified technical failures or after a successful appeal.'],
  ['Is training compulsory?', 'No. Training is optional and is suggested only when your results show specific gaps.'],
  ['I need an accessibility accommodation.', 'Write to support before starting. We can extend time or adjust proctoring requirements for documented needs.'],
];

function HelpForms({ db, student }: { db: DemoDB; student: Student }) {
  const toast = useToast();
  const [topic, setTopic] = React.useState('Technical issue during the assessment');
  const [text, setText] = React.useState('');
  const [appeal, setAppeal] = React.useState('');
  const review = db.reviews.find((r) => r.studentId === student.id);
  const canAppeal = student.securityStatus === 'UNDER_REVIEW' || student.securityStatus === 'INVALIDATED';
  const send = () => {
    addNote(student.id, 'NOTE', `Support request (${topic}): ${text.trim()}`, { name: student.name, role: 'Student' });
    setText(''); toast({ tone: 'success', title: 'Request sent', description: 'The support team will reply on your registered email.' });
  };
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader title="Contact support" description={`Replies go to ${student.email}.`} />
        <CardBody className="space-y-4">
          <Field label="What do you need help with?" htmlFor="topic"><Select id="topic" value={topic} onChange={(e) => setTopic(e.target.value)}>{['Technical issue during the assessment', 'Payment or refund', 'Access expired or extension request', 'Accessibility accommodation', 'Report or results', 'Data and privacy request', 'Something else'].map((t) => <option key={t}>{t}</option>)}</Select></Field>
          <Field label="Describe the issue" htmlFor="msg" hint="Include what happened and the approximate time."><Textarea id="msg" rows={4} value={text} onChange={(e) => setText(e.target.value)} maxLength={1000} /></Field>
          <Button variant="dark" disabled={text.trim().length < 10} onClick={send} data-testid="send-support"><LifeBuoy className="h-4 w-4" />Send request</Button>
          <p className="flex items-center gap-2 border-t border-line pt-3 text-[13px] text-ink-500"><Mail className="h-4 w-4" />Or write to <a href={`mailto:${db.settings.privacy.supportEmail}`} className="font-medium text-ink-900 underline">{db.settings.privacy.supportEmail}</a> with your Candidate ID {student.id}.</p>
        </CardBody>
      </Card>
      <Card>
        <CardHeader title="Security review and appeals" action={<StatusBadge status={student.securityStatus} />} />
        <CardBody className="space-y-4">
          {review?.appeal ? (
            <Alert tone={review.appeal.status === 'OPEN' ? 'info' : 'success'} title={review.appeal.status === 'OPEN' ? 'Your appeal is being reviewed' : 'Your appeal was resolved'}>Submitted {fmtDateTime(review.appeal.at)}. “{review.appeal.text}”{review.appeal.resolution ? ` Resolution: ${review.appeal.resolution}` : ''}</Alert>
          ) : canAppeal ? (<>
            <p className="text-sm leading-relaxed text-ink-700">{student.securityStatus === 'INVALIDATED' ? 'Your attempt was invalidated after a manual review. If you believe this is wrong, explain what happened. A different reviewer will look at it.' : 'Your attempt is waiting for a manual review. If something outside your control triggered the events (for example a power cut or a system notification), tell the reviewer here.'}</p>
            <Field label="Your explanation" htmlFor="appeal"><Textarea id="appeal" rows={4} value={appeal} onChange={(e) => setAppeal(e.target.value)} maxLength={1000} /></Field>
            <Button variant="primary" disabled={appeal.trim().length < 20} onClick={() => { submitAppeal(student.id, appeal.trim()); setAppeal(''); toast({ tone: 'success', title: 'Appeal submitted', description: 'A reviewer will respond within 2 working days.' }); }} data-testid="submit-appeal"><ShieldAlert className="h-4 w-4" />Submit appeal</Button>
            <p className="text-[12.5px] text-ink-500">Minimum 20 characters.</p>
          </>) : <p className="text-sm leading-relaxed text-ink-500">You have no review or decision to appeal. If your attempt is ever flagged, you can explain the circumstances here and a reviewer will consider it before any decision is final.</p>}
          {review?.status && review.status !== 'PENDING' && <p className="text-[13px] text-ink-700">Latest decision: <StatusBadge status={review.status} />{review.notes ? ` ${review.notes}` : ''}</p>}
        </CardBody>
      </Card>
    </div>
  );
}

export default function Help() {
  return (
    <StudentGate>
      {({ db, student }) => (
        <div className="space-y-6">
          <PageHeader title="Help and Support" description="Answers to common questions, support and appeals." />
          <HelpForms db={db} student={student} />
          <Card>
            <CardHeader title="Frequently asked questions" />
            <div className="divide-y divide-line">{FAQS.map(([q, a]) => <details key={q} className="group px-5 py-3.5"><summary className="cursor-pointer list-none text-sm font-semibold text-ink-900 marker:hidden"><span className="mr-2 inline-block text-ink-400 transition group-open:rotate-90">›</span>{q}</summary><p className="mt-2 pl-5 text-[13.5px] leading-relaxed text-ink-700">{a}</p></details>)}</div>
          </Card>
        </div>
      )}
    </StudentGate>
  );
}
