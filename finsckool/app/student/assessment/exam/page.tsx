'use client';
import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AlertTriangle, Bookmark, BookmarkCheck, Calculator as CalcIcon, Camera, CameraOff, ChevronLeft, ChevronRight, Eraser, FileText, Maximize, ShieldAlert, ShieldCheck, Wifi, WifiOff } from 'lucide-react';
import { Alert, Button, Card, DemoBadge, Dialog, EmptyState, PageSkeleton, buttonClass } from '@/components/ui';
import { Calculator } from '@/components/assessment/calculator';
import { api } from '@/hooks/use-session';
import { pad2, splitDuration } from '@/hooks/use-now';
import { useStudent } from '@/hooks/use-student';
import { DEMO_MODE } from '@/config/app';
import { EXAM_RULES } from '@/config/program';
import { EVENT_LABEL, useProctoring } from '@/features/proctoring/use-proctoring';
import { enterFullscreen, exitFullscreen, getStream, requestMedia, setStream, stopStream } from '@/features/proctoring/media';
import { completeAttempt, patchAttempt } from '@/services/mock/actions';
import { cn, fmtTime } from '@/lib/utils';
import type { AssessmentResult, Attempt, DemoDB, Severity, Student } from '@/types';

type SaveState = 'idle' | 'saving' | 'saved' | 'offline';

function Exam({ db, student, attempt }: { db: DemoDB; student: Student; attempt: Attempt }) {
  const router = useRouter();
  const a = db.settings.assessment; const p = db.settings.proctoring;
  const qs = attempt.questions; const deadline = Date.parse(attempt.deadline);

  const [idx, setIdx] = React.useState(() => Math.max(0, qs.findIndex((q) => !attempt.answers[q.qid]?.length)));
  const [answers, setAnswers] = React.useState<Record<string, number[]>>(attempt.answers);
  const [marked, setMarked] = React.useState<string[]>(attempt.marked);
  const [visited, setVisited] = React.useState<string[]>(attempt.visited);
  const [remaining, setRemaining] = React.useState(deadline - Date.now());
  const [save, setSave] = React.useState<SaveState>('idle');
  const [savedAt, setSavedAt] = React.useState(attempt.lastSavedAt ?? '');
  const [confirm, setConfirm] = React.useState(false);
  const [submitting, setSubmitting] = React.useState<false | 'manual' | 'auto'>(false);
  const [submitError, setSubmitError] = React.useState('');
  const [showRules, setShowRules] = React.useState(false);
  const [calc, setCalc] = React.useState(false);
  const [events, setEvents] = React.useState(() => db.events.filter((e) => e.attemptId === attempt.id && e.severity !== 'INFO').length);
  const [notice, setNotice] = React.useState<{ type: string; severity: Severity } | null>(null);
  const [warn, setWarn] = React.useState(false);
  const fsSupported = attempt.deviceCheck?.fullscreen !== 'warn';
  const [needFs, setNeedFs] = React.useState(false);
  const [cam, setCam] = React.useState<'on' | 'off' | 'lost'>('off');
  const videoRef = React.useRef<HTMLVideoElement>(null);
  const answersRef = React.useRef(answers); answersRef.current = answers;
  const clock = React.useRef({ server: Date.now(), perf: performance.now() });
  const submitted = React.useRef(false);
  const q = qs[idx];

  // ---- server-authoritative clock: local clock changes do not move the timer
  const serverNow = () => clock.current.server + (performance.now() - clock.current.perf);
  const sync = (server: number) => { clock.current = { server, perf: performance.now() }; };
  React.useEffect(() => { api<{ now: number }>('/api/attempts/time').then((r) => { if (r.ok) sync(r.data.now); }); }, []);

  const submit = React.useCallback(async (auto: boolean) => {
    if (submitted.current) return; submitted.current = true;
    setSubmitting(auto ? 'auto' : 'manual'); setSubmitError(''); setConfirm(false);
    let r = await api<{ result: AssessmentResult }>('/api/attempts/submit', { attemptToken: attempt.token, answers: answersRef.current, auto });
    for (let i = 0; !r.ok && r.status === 0 && i < 5; i++) { await new Promise((res) => setTimeout(res, 2000 * (i + 1))); r = await api('/api/attempts/submit', { attemptToken: attempt.token, answers: answersRef.current, auto }); }
    if (!r.ok) { submitted.current = false; setSubmitting(false); setSubmitError(r.code === 'ALREADY_SUBMITTED' ? 'This attempt was already submitted from another session. The first submission stands. Contact support if your result does not appear.' : `${r.message} Your answers are safe on this device. Try again.`); return; }
    completeAttempt(student.id, r.data.result);
    stopStream(); await exitFullscreen();
    router.replace('/student/assessment/submitted');
  }, [attempt.token, router, student.id]);

  React.useEffect(() => {
    const t = setInterval(() => { const left = deadline - serverNow(); setRemaining(left); if (left <= 0) submit(true); }, 500);
    return () => clearInterval(t);
  }, [deadline, submit]);

  // ---- proctoring
  const { online, duplicate, record } = useProctoring({
    attemptId: attempt.id, studentId: student.id, attemptToken: attempt.token, inactivitySeconds: p.inactivitySeconds, severity: p.severity,
    onEvent: (type, severity, count) => {
      setEvents(count);
      if (type === 'FULLSCREEN_EXIT' && p.requireFullscreen && fsSupported) setNeedFs(true);
      if (severity !== 'INFO') { setNotice({ type, severity }); if (count === p.warnAfter) setWarn(true); }
    },
  });
  React.useEffect(() => { if (!notice) return; const t = setTimeout(() => setNotice(null), 6000); return () => clearTimeout(t); }, [notice]);
  React.useEffect(() => { if (p.requireFullscreen && fsSupported && !document.fullscreenElement) setNeedFs(true); /* after a refresh */ }, [p.requireFullscreen, fsSupported]);

  // ---- camera self-view; re-acquired silently after a refresh if it was granted during the device check
  React.useEffect(() => {
    let cancelled = false;
    const attach = (s: MediaStream) => {
      setCam('on'); const v = videoRef.current; if (v) { v.srcObject = s; v.play().catch(() => {}); }
      s.getVideoTracks().forEach((t) => (t.onended = () => { setCam('lost'); record('WEBCAM_DISCONNECTED', 'The webcam stream ended.'); }));
      s.getAudioTracks().forEach((t) => (t.onended = () => record('MIC_DISCONNECTED', 'The microphone stream ended.')));
    };
    const existing = getStream();
    if (existing?.getVideoTracks().length) attach(existing);
    else if (attempt.deviceCheck?.camPermission === 'pass') requestMedia({ video: true, audio: attempt.deviceCheck?.micPermission === 'pass' }).then((r) => { if (cancelled) { if (r.ok) r.stream.getTracks().forEach((t) => t.stop()); return; } if (r.ok) { setStream(r.stream); attach(r.stream); } else { setCam('lost'); record('WEBCAM_DISCONNECTED', 'The webcam could not be restarted after a reload.', 'cam-reacquire'); } });
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---- autosave: instantly to this device, then acknowledged by the server
  const pushSave = React.useCallback(async () => {
    if (submitted.current) return;
    if (!navigator.onLine) { setSave('offline'); return; }
    setSave('saving');
    const r = await api<{ savedAt: string; serverNow: number }>('/api/attempts/save', { attemptToken: attempt.token, answers: answersRef.current });
    if (r.ok) { sync(r.data.serverNow); setSave('saved'); setSavedAt(r.data.savedAt); patchAttempt(attempt.id, { lastSavedAt: r.data.savedAt }); }
    else if (r.code === 'TIME_EXPIRED') submit(true);
    else if (r.code === 'ALREADY_SUBMITTED') setSubmitError('This attempt was already submitted from another session.');
    else setSave('offline');
  }, [attempt.id, attempt.token, submit]);
  const debounce = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const queueSave = () => { if (debounce.current) clearTimeout(debounce.current); debounce.current = setTimeout(pushSave, 1200); };
  React.useEffect(() => { const t = setInterval(pushSave, 25000); return () => { clearInterval(t); if (debounce.current) clearTimeout(debounce.current); }; }, [pushSave]);
  React.useEffect(() => { if (online && save === 'offline') pushSave(); }, [online, save, pushSave]);

  const setAnswer = (qid: string, next: number[]) => { const n = { ...answersRef.current, [qid]: next }; if (!next.length) delete n[qid]; answersRef.current = n; setAnswers(n); patchAttempt(attempt.id, { answers: n }); queueSave(); };
  const choose = (i: number) => { if (q.type === 'MULTIPLE') { const cur = answers[q.qid] ?? []; setAnswer(q.qid, cur.includes(i) ? cur.filter((x) => x !== i) : [...cur, i].sort()); } else setAnswer(q.qid, [i]); };
  const go = (n: number) => { const t = Math.max(0, Math.min(qs.length - 1, n)); setIdx(t); const id = qs[t].qid; if (!visited.includes(id)) { const v = [...visited, id]; setVisited(v); patchAttempt(attempt.id, { visited: v }); } window.scrollTo({ top: 0 }); };
  const toggleMark = () => { const m = marked.includes(q.qid) ? marked.filter((x) => x !== q.qid) : [...marked, q.qid]; setMarked(m); patchAttempt(attempt.id, { marked: m }); };

  const answered = qs.filter((x) => answers[x.qid]?.length).length;
  const { h, m, s } = splitDuration(remaining); const low = remaining < 5 * 60_000;
  const timeText = h > 0 ? `${h}:${pad2(m)}:${pad2(s)}` : `${pad2(m)}:${pad2(s)}`;

  if (duplicate) return (
    <div className="flex min-h-screen items-center justify-center bg-surface p-6"><Card className="max-w-md p-8 text-center"><ShieldAlert className="mx-auto h-10 w-10 text-danger" /><h1 className="mt-3 text-xl font-bold" data-testid="duplicate-tab">This assessment is already open in another tab</h1><p className="mt-2 text-sm text-ink-500">Only one active session is allowed. Close this tab and continue in the original one. This event has been recorded.</p></Card></div>
  );

  return (
    <div className="no-select flex min-h-screen flex-col bg-surface">
      <header className="sticky top-0 z-30 border-b border-line bg-white">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center gap-x-5 gap-y-2 px-4 py-2.5 sm:px-6">
          <div className="flex items-center gap-2.5"><span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand font-display text-sm font-extrabold text-ink-900">F</span><div className="leading-tight"><p className="font-display text-[13px] font-extrabold tracking-wide text-ink-900">FINSCKOOL</p><p className="text-[11px] text-ink-500">{a.name}</p></div></div>
          <div className="hidden border-l border-line pl-5 leading-tight md:block"><p className="text-[11px] text-ink-400">Candidate</p><p className="tabular text-[13px] font-semibold text-ink-900">{student.id}</p></div>
          <div className="ml-auto flex flex-wrap items-center gap-2 text-[12px] font-medium">
            {DEMO_MODE && <DemoBadge label="Demo mode" />}
            <span className={cn('inline-flex items-center gap-1.5 rounded-full px-2.5 py-1', events === 0 ? 'bg-success-soft text-success' : 'bg-warning-soft text-amber-800')} title="Browser-level monitoring is active">{events === 0 ? <ShieldCheck className="h-3.5 w-3.5" /> : <ShieldAlert className="h-3.5 w-3.5" />}<span className="hidden sm:inline">{events === 0 ? 'Monitored session' : `${events} security event${events > 1 ? 's' : ''}`}</span></span>
            <span className={cn('inline-flex items-center gap-1.5 rounded-full px-2.5 py-1', online ? 'bg-surface text-ink-700' : 'bg-danger-soft text-danger')} data-testid="network-status">{online ? <Wifi className="h-3.5 w-3.5" /> : <WifiOff className="h-3.5 w-3.5" />}<span className="hidden sm:inline">{online ? 'Online' : 'Offline'}</span></span>
            <span className={cn('inline-flex items-center gap-1.5 rounded-full px-2.5 py-1', cam === 'on' ? 'bg-surface text-ink-700' : cam === 'lost' ? 'bg-danger-soft text-danger' : 'bg-surface text-ink-400')}>{cam === 'on' ? <Camera className="h-3.5 w-3.5" /> : <CameraOff className="h-3.5 w-3.5" />}<span className="hidden sm:inline">{cam === 'on' ? 'Camera on' : cam === 'lost' ? 'Camera lost' : 'Camera off'}</span></span>
            <span role="timer" aria-label="Time remaining" data-testid="exam-timer" className={cn('tabular inline-flex min-w-[92px] items-center justify-center rounded-lg px-3 py-1.5 font-display text-lg font-bold', low ? 'bg-danger text-white' : 'bg-ink-900 text-white')}>{timeText}</span>
          </div>
        </div>
        {notice && <div className="border-t border-amber-200 bg-warning-soft px-4 py-2 text-center text-[13px] text-amber-900" role="alert" data-testid="security-notice"><AlertTriangle className="mr-1.5 inline h-4 w-4" />Security event recorded: {EVENT_LABEL[notice.type] ?? notice.type}. Please stay on this screen.</div>}
        {!online && <div className="border-t border-red-200 bg-danger-soft px-4 py-2 text-center text-[13px] text-danger" role="alert">You are offline. Keep answering: your answers are saved on this device and will sync when the connection returns. The timer keeps running.</div>}
        <span className="sr-only" aria-live="polite">{low && remaining > 0 ? (remaining < 60_000 ? 'Less than one minute remaining' : 'Less than five minutes remaining') : ''}</span>
      </header>

      <div className="mx-auto grid w-full max-w-[1400px] flex-1 gap-5 px-4 py-5 sm:px-6 lg:grid-cols-[1fr_320px]">
        <main>
          <Card className="p-5 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-4">
              <div><p className="text-[12px] font-semibold uppercase tracking-wider text-ink-400">Question <span data-testid="question-number">{idx + 1}</span> of {qs.length}</p><p className="mt-0.5 text-[13px] font-medium text-brand-700">{q.subject}</p></div>
              <div className="flex items-center gap-2 text-[12px] text-ink-500">{marked.includes(q.qid) && <span className="rounded-full bg-review-soft px-2.5 py-1 font-semibold text-review">Marked for review</span>}<span className="rounded-full bg-surface px-2.5 py-1 font-semibold text-ink-700">{q.marks} marks</span></div>
            </div>
            <p className="mt-5 whitespace-pre-line text-[16px] leading-relaxed text-ink-900" data-testid="question-text">{q.text}</p>
            {q.table && (
              <div className="scroll-thin mt-4 overflow-x-auto rounded-lg border border-line">
                <table className="w-full text-sm"><thead><tr className="bg-surface">{q.table.headers.map((hd) => <th key={hd} className="tabular px-3 py-2 text-left text-[12px] font-semibold text-ink-700">{hd}</th>)}</tr></thead>
                  <tbody>{q.table.rows.map((r, ri) => <tr key={ri} className="border-t border-line">{r.map((c, ci) => <td key={ci} className={cn('tabular px-3 py-2', ci === 0 ? 'font-medium text-ink-900' : 'text-ink-700')}>{c}</td>)}</tr>)}</tbody></table>
              </div>
            )}
            <fieldset className="mt-6 space-y-2.5">
              <legend className="mb-2 text-[12.5px] text-ink-500">{q.type === 'MULTIPLE' ? 'Select all that apply' : 'Select one answer'}</legend>
              {q.options.map((opt, i) => {
                const on = (answers[q.qid] ?? []).includes(i);
                return (
                  <label key={i} data-testid={`option-${i}`} className={cn('flex cursor-pointer items-start gap-3 rounded-lg border px-4 py-3 text-[15px] transition', on ? 'border-ink-900 bg-brand-50 ring-1 ring-ink-900' : 'border-line bg-white hover:border-ink-300')}>
                    <input type={q.type === 'MULTIPLE' ? 'checkbox' : 'radio'} name={`q-${q.qid}`} checked={on} onChange={() => choose(i)} className="mt-1 h-4 w-4 accent-[#2D2D2E]" />
                    <span className="tabular w-5 shrink-0 font-semibold text-ink-400">{String.fromCharCode(65 + i)}.</span><span className="text-ink-900">{opt}</span>
                  </label>
                );
              })}
            </fieldset>
            <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
              <div className="flex flex-wrap gap-2">
                <Button variant="outline" size="sm" onClick={() => setAnswer(q.qid, [])} disabled={!answers[q.qid]?.length} data-testid="clear-response"><Eraser className="h-4 w-4" />Clear Response</Button>
                <Button variant="outline" size="sm" onClick={toggleMark} data-testid="mark-review" aria-pressed={marked.includes(q.qid)}>{marked.includes(q.qid) ? <BookmarkCheck className="h-4 w-4 text-review" /> : <Bookmark className="h-4 w-4" />}{marked.includes(q.qid) ? 'Unmark' : 'Mark for Review'}</Button>
                {a.calculatorAllowed && <Button variant="outline" size="sm" onClick={() => setCalc((c) => !c)} data-testid="open-calculator"><CalcIcon className="h-4 w-4" />Calculator</Button>}
              </div>
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => go(idx - 1)} disabled={idx === 0} data-testid="prev"><ChevronLeft className="h-4 w-4" />Previous</Button>
                {idx < qs.length - 1 ? <Button variant="dark" onClick={() => { pushSave(); go(idx + 1); }} data-testid="save-next">Save and Next<ChevronRight className="h-4 w-4" /></Button> : <Button variant="primary" onClick={() => { pushSave(); setConfirm(true); }} data-testid="review-submit">Review and Submit</Button>}
              </div>
            </div>
          </Card>
          {submitError && <Alert tone="error" className="mt-4" title="Submission problem">{submitError}</Alert>}
        </main>

        <aside className="space-y-4">
          <Card className="overflow-hidden">
            <div className="relative aspect-video bg-ink-900">
              <video ref={videoRef} muted playsInline autoPlay className={cn('h-full w-full -scale-x-100 object-cover', cam !== 'on' && 'hidden')} aria-label="Your webcam preview" />
              {cam !== 'on' && <div className="flex h-full flex-col items-center justify-center gap-1 text-white/60"><CameraOff className="h-6 w-6" /><p className="text-[12px]">{cam === 'lost' ? 'Camera disconnected' : 'Camera not enabled (preview)'}</p></div>}
              {cam === 'on' && <span className="absolute left-2 top-2 inline-flex items-center gap-1.5 rounded-full bg-black/60 px-2 py-0.5 text-[11px] font-medium text-white"><span className="h-1.5 w-1.5 animate-pulse rounded-full bg-red-500" />Live self-view</span>}
            </div>
            {DEMO_MODE && <p className="border-t border-line px-3 py-2 text-[11.5px] leading-snug text-ink-500">Preview: the camera feed is not recorded or uploaded. AI face analysis needs the production proctoring service.</p>}
          </Card>
          <Card className="p-4">
            <div className="flex items-center justify-between text-[13px]"><p className="font-semibold text-ink-900">Progress</p><p className="tabular text-ink-500" data-testid="progress-count">{answered} of {qs.length} answered</p></div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-line"><div className="h-full rounded-full bg-success transition-all" style={{ width: `${(answered / qs.length) * 100}%` }} /></div>
            <div className="mt-4 grid grid-cols-8 gap-1.5 lg:grid-cols-6" role="navigation" aria-label="Question navigation">
              {qs.map((x, i) => {
                const isA = !!answers[x.qid]?.length, isM = marked.includes(x.qid), isC = i === idx;
                return <button key={x.qid} onClick={() => go(i)} data-testid={`grid-${i + 1}`} data-state={isC ? 'current' : isM ? 'marked' : isA ? 'answered' : 'unanswered'} aria-label={`Question ${i + 1}, ${isC ? 'current' : isM ? 'marked for review' : isA ? 'answered' : 'unanswered'}`} aria-current={isC ? 'true' : undefined}
                  className={cn('tabular relative h-9 rounded-md text-[12.5px] font-semibold transition', isC ? 'bg-brand text-ink-900 ring-2 ring-ink-900' : isM ? 'bg-review text-white' : isA ? 'bg-success text-white' : 'bg-line/80 text-ink-700 hover:bg-line')}>{i + 1}{isM && isA && !isC && <span className="absolute right-0.5 top-0.5 h-1.5 w-1.5 rounded-full bg-success ring-1 ring-white" />}</button>;
              })}
            </div>
            <ul className="mt-4 grid grid-cols-2 gap-x-3 gap-y-1.5 text-[12px] text-ink-700">
              {[['bg-success', `Answered (${answered})`], ['bg-brand', 'Current'], ['bg-review', `Marked (${marked.length})`], ['bg-line', `Unanswered (${qs.length - answered})`]].map(([c, l]) => <li key={l} className="flex items-center gap-2"><span className={cn('h-3 w-3 rounded-sm', c)} />{l}</li>)}
            </ul>
          </Card>
          <Card className="p-4 text-[12.5px]">
            <p className="text-[13px] font-semibold text-ink-900">Security status</p>
            <ul className="mt-2 space-y-1.5 text-ink-700">
              <li className="flex justify-between"><span>Events recorded</span><span className="tabular font-semibold" data-testid="security-count">{events}</span></li>
              <li className="flex justify-between"><span>Full screen</span><span className="font-semibold">{!p.requireFullscreen ? 'Not required' : !fsSupported ? 'Unavailable' : needFs ? 'Exited' : 'Active'}</span></li>
              <li className="flex justify-between"><span>Secure browser</span><span className="font-semibold text-ink-400">Not in preview</span></li>
            </ul>
            <p className="mt-2 leading-snug text-ink-400">Events are reviewed by a person. A flag is not proof of malpractice.</p>
          </Card>
        </aside>
      </div>

      <footer className="sticky bottom-0 z-20 border-t border-line bg-white">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center gap-3 px-4 py-3 sm:px-6">
          <Button variant="ghost" size="sm" onClick={() => setShowRules(true)}><FileText className="h-4 w-4" />Examination Instructions</Button>
          <p className="text-[12.5px] text-ink-500" data-testid="last-saved" data-save={save}>{save === 'saving' ? 'Saving…' : save === 'offline' ? 'Saved on this device. Waiting for connection.' : savedAt ? `Last saved ${fmtTime(savedAt)}` : 'Answers save automatically'}</p>
          <Button variant="primary" className="ml-auto" onClick={() => setConfirm(true)} loading={!!submitting} data-testid="submit-exam">Submit Assessment</Button>
        </div>
      </footer>

      <Calculator open={calc} onClose={() => setCalc(false)} />

      <Dialog open={confirm} onClose={() => setConfirm(false)} title="Submit your assessment?" description="You have one attempt. After submitting you cannot change your answers."
        footer={<><Button variant="outline" onClick={() => setConfirm(false)}>Keep working</Button><Button variant="primary" onClick={() => submit(false)} data-testid="confirm-submit">Submit now</Button></>}>
        <dl className="grid grid-cols-3 gap-3 text-center">
          {[['Answered', answered, 'text-success'], ['Unanswered', qs.length - answered, 'text-ink-900'], ['Marked for review', marked.length, 'text-review']].map(([l, v, c]) => <div key={l as string} className="rounded-lg border border-line bg-surface/60 p-3"><dd className={cn('tabular text-2xl font-bold', c as string)}>{v}</dd><dt className="text-[12px] text-ink-500">{l}</dt></div>)}
        </dl>
        {qs.length - answered > 0 && <Alert tone="warning" className="mt-4">{qs.length - answered} question{qs.length - answered > 1 ? 's are' : ' is'} unanswered. {a.negativeMarking > 0 ? '' : 'There is no negative marking.'}</Alert>}
        <p className="mt-3 text-[12.5px] text-ink-500">Time remaining: <span className="tabular font-semibold text-ink-900">{timeText}</span></p>
      </Dialog>

      <Dialog open={showRules} onClose={() => setShowRules(false)} title="Examination instructions" footer={<Button variant="dark" onClick={() => setShowRules(false)}>Back to assessment</Button>}>
        <ol className="space-y-2 text-sm leading-relaxed text-ink-700">{EXAM_RULES.map((r, i) => <li key={r} className="flex gap-2"><span className="tabular font-semibold text-ink-900">{i + 1}.</span>{r}</li>)}</ol>
        <p className="mt-3 text-[12.5px] text-ink-500">The timer continues while this window is open.</p>
      </Dialog>

      <Dialog open={warn} onClose={() => setWarn(false)} title="Security warning" footer={<Button variant="dark" onClick={() => setWarn(false)} data-testid="ack-warning">I understand</Button>}>
        <p className="text-sm leading-relaxed text-ink-700">{events} security events have been recorded in this attempt. Please stay in full screen on this tab. If events continue, your attempt will be sent for a manual review before your report is released.</p>
        <p className="mt-2 text-[12.5px] text-ink-500">This is a warning, not a penalty. Your score is not affected by this message.</p>
      </Dialog>

      {needFs && !submitting && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink-900/90 p-6" role="alertdialog" aria-modal="true" aria-label="Return to full screen">
          <Card className="max-w-md p-7 text-center"><Maximize className="mx-auto h-9 w-9 text-ink-900" /><h2 className="mt-3 text-lg font-bold">Return to full screen to continue</h2><p className="mt-2 text-sm text-ink-500">The assessment must stay in full screen. The timer is still running.</p>
            <Button variant="primary" className="mt-5" onClick={async () => { const ok = await enterFullscreen(); if (!ok) record('FULLSCREEN_EXIT', 'Full screen could not be restored in this browser.', 'fs-unavailable'); setNeedFs(false); }} data-testid="reenter-fullscreen">Enter full screen</Button></Card>
        </div>
      )}
      {submitting && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-white/90" role="status"><div className="text-center"><div className="mx-auto h-9 w-9 animate-spin rounded-full border-[3px] border-line border-t-ink-900" /><p className="mt-4 text-sm font-semibold text-ink-900">{submitting === 'auto' ? 'Time is up. Submitting your answers…' : 'Submitting your assessment…'}</p><p className="mt-1 text-[13px] text-ink-500">Please do not close this window.</p></div></div>
      )}
    </div>
  );
}

export default function ExamPage() {
  const router = useRouter();
  const { db, student, attempt, ready } = useStudent();
  const done = !!attempt && attempt.status !== 'IN_PROGRESS';
  React.useEffect(() => { if (ready && done) router.replace('/student/assessment/submitted'); }, [ready, done, router]);
  if (!ready || done) return <div className="p-8"><PageSkeleton /></div>;
  if (!db || !student || !attempt) {
    return <div className="mx-auto max-w-lg p-8"><Card><EmptyState title="No assessment in progress" description="Start your assessment from the dashboard. If you were in the middle of a test on another device, continue there." action={<Link href="/student/dashboard" className={buttonClass('dark', 'sm')}>Go to dashboard</Link>} /></Card></div>;
  }
  return <Exam key={attempt.id} db={db} student={student} attempt={attempt} />;
}
