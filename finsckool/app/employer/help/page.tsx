'use client';
import { CalendarClock, FileCheck2, Lock, Mail, ShieldCheck, Users } from 'lucide-react';
import { Alert, Card, CardBody, CardHeader, PageHeader, PageSkeleton } from '@/components/ui';
import { SUPPORT_EMAIL } from '@/config/app';
import { useDemo } from '@/services/mock/store';

const STEPS = [
  { icon: FileCheck2, t: 'Submit an opening', d: 'Share the role, skills, location and salary range. The placement team reviews it and opens it for candidates.' },
  { icon: Users, t: 'Review shared candidates', d: 'Candidates who match and have consented appear in your Candidates list with their domain, experience and assessment band.' },
  { icon: CalendarClock, t: 'Shortlist and request interviews', d: 'Shortlist or request an interview in one click. The placement team coordinates the schedule with the candidate.' },
  { icon: ShieldCheck, t: 'Record the outcome', d: 'Add feedback at each stage. Offers and joining details are confirmed with the placement team.' },
];
const FAQS = [
  ['Why can I not see a phone number or email?', 'Candidate contact details are not shared through the portal. Interviews are arranged by the placement team so candidates are contacted only for roles they have agreed to be considered for.'],
  ['What does the assessment band mean?', 'It is the range in which the candidate scored on the Finsckool Finance Career Assessment. It is a provisional screening signal based on one proctored online test, not a certification, and should be weighed alongside your own interview.'],
  ['Why are some candidates not shown?', 'A profile appears only after the candidate gives explicit consent to share it with employers. Until then it stays with the placement team.'],
  ['Does Finsckool guarantee a hire?', 'No. Finsckool introduces prepared candidates where there is a genuine match. Hiring decisions are yours, and candidates are free to decline.'],
  ['How may I use candidate information?', 'Only to evaluate the candidate for the opening they were shared for. Do not add candidates to marketing lists or pass their details to third parties.'],
];

export default function EmployerHelpPage() {
  const db = useDemo();
  if (!db) return <PageSkeleton />;
  const email = db.settings.privacy.supportEmail || SUPPORT_EMAIL;
  return (
    <div>
      <PageHeader title="Help" description="How the employer portal works, what you can see and how to reach the placement team." />
      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-4">
          <Card>
            <CardHeader title="How it works" />
            <CardBody className="grid gap-4 sm:grid-cols-2">
              {STEPS.map((s, i) => <div key={s.t} className="flex gap-3"><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-line text-ink-500"><s.icon className="h-4 w-4" /></span><div><p className="text-sm font-semibold text-ink-900">{i + 1}. {s.t}</p><p className="mt-0.5 text-[13px] leading-relaxed text-ink-500">{s.d}</p></div></div>)}
            </CardBody>
          </Card>
          <Card>
            <CardHeader title="Common questions" />
            <CardBody className="divide-y divide-line p-0">
              {FAQS.map(([q, a]) => <details key={q} className="group px-4 py-3"><summary className="cursor-pointer list-none text-sm font-medium text-ink-900 marker:hidden">{q}</summary><p className="mt-2 text-[13.5px] leading-relaxed text-ink-500">{a}</p></details>)}
            </CardBody>
          </Card>
        </div>
        <div className="space-y-4">
          <Card>
            <CardHeader title="Contact the placement team" />
            <CardBody>
              <a href={`mailto:${email}`} className="flex items-center gap-3 rounded-md border border-line p-3 hover:bg-surface"><span className="flex h-8 w-8 items-center justify-center rounded-md border border-line text-ink-500"><Mail className="h-4 w-4" /></span><span><span className="block text-sm font-medium text-ink-900">{email}</span><span className="block text-xs text-ink-400">Openings, interview scheduling and access requests</span></span></a>
              <p className="mt-3 text-[13px] leading-relaxed text-ink-500">Include your company name and the job title so the team can help quickly.</p>
            </CardBody>
          </Card>
          <Alert tone="info" title="Privacy by design"><span className="inline-flex items-start gap-1.5"><Lock className="mt-0.5 h-4 w-4 shrink-0" />The portal shows only what candidates agreed to share. Exact scores, answers, proctoring records, counselling notes and compensation details are never visible to employers.</span></Alert>
        </div>
      </div>
    </div>
  );
}
