'use client';
import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AlertTriangle, Bookmark, BookmarkCheck, Calculator as CalcIcon, ChevronLeft, ChevronRight, Eraser, FileText, LayoutGrid, Maximize, ShieldAlert, Video, VideoOff } from 'lucide-react';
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
  const [cam, setCam] = React.useState<'on' | 'off' | 'lost' | 'muted'>('off');
  const [mic, setMic] = React.useState<'on' | 'off' | 'lost' | 'muted'>('off');
  const [panel, setPanel] = React.useState<null | 'nav' | 'proctor'>(null);
  const [subject, setSubject] = React.useState('');
  const scrollRef = React.useRef<HTMLDivElement>(null);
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
      s.getVideoTracks().forEach((t) => {
        t.onended = () => { setCam('lost'); record('WEBCAM_DISCONNECTED', 'The webcam stream ended.'); };
        t.onmute = () => { setCam('muted'); record('WEBCAM_DISCONNECTED', 'The webcam feed was interrupted.'); };
        t.onunmute = () => setCam('on');
      });
      const audio = s.getAudioTracks();
      setMic(audio.length ? (audio.some((t) => t.muted) ? 'muted' : 'on') : 'off');
      audio.forEach((t) => {
        t.onended = () => { setMic('lost'); record('MIC_DISCONNECTED', 'The microphone stream ended.'); };
        t.onmute = () => { setMic('muted'); record('MIC_DISCONNECTED', 'The microphone was muted or interrupted.'); };
        t.onunmute = () => setMic('on');
      });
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
  const go = (n: number) => { const t = Math.max(0, Math.min(qs.length - 1, n)); setIdx(t); const id = qs[t].qid; if (!visited.includes(id)) { const v = [...visited, id]; setVisited(v); patchAttempt(attempt.id, { visited: v }); } scrollRef.current?.scrollTo({ top: 0 }); };
  const toggleMark = () => { const m = marked.includes(q.qid) ? marked.filter((x) => x !== q.qid) : [...marked, q.qid]; setMarked(m); patchAttempt(attempt.id, { marked: m }); };

  const answered = qs.filter((x) => answers[x.qid]?.length).length;
  const { h, m, s } = splitDuration(remaining); const low = remaining < 5 * 60_000;
  const timeText = h > 0 ? `${h}:${pad2(m)}:${pad2(s)}` : `${pad2(m)}:${pad2(s)}`;

  const unanswered = qs.length - answered;
  const curMarked = marked.includes(q.qid);
  const subjects = React.useMemo(() => Array.from(new Set(qs.map((x) => x.subject))), [qs]);
  const alerts = db.events.filter((e) => e.attemptId === attempt.id && e.severity !== 'INFO').slice(-6).reverse();
  const fsState = !p.requireFullscreen ? 'Not required' : !fsSupported ? 'Unavailable' : needFs ? 'Exited' : 'Active';
  const saveText = save === 'saving' ? 'Saving…' : save === 'offline' ? 'Saved on this device. Waiting for connection.' : savedAt ? `Last saved ${fmtTime(savedAt)}` : 'Answers save automatically';

  if (duplicate) return (
    <div className="flex min-h-screen items-center justify-center bg-surface p-6"><Card className="max-w-md p-7 text-center"><ShieldAlert className="mx-auto h-8 w-8 text-danger" /><h1 className="mt-3 text-lg font-semibold text-ink-900" data-testid="duplicate-tab">This assessment is already open in another tab</h1><p className="mt-2 text-[13.5px] text-ink-500">Only one active session is allowed. Close this tab and continue in the original one. This event has been recorded.</p></Card></div>
  );

  return (
    <div className="no-select flex h-screen min-h-[560px] flex-col overflow-hidden bg-surface" data-testid="exam-workspace">
      {/* ---- header */}
      <header className="z-30 shrink-0 border-b border-line bg-white">
        <div className="flex h-14 items-center gap-3 px-3 sm:px-4">
          <button type="button" className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-line text-ink-700 lg:hidden" aria-label="Question navigation" aria-expanded={panel === 'nav'} onClick={() => setPanel(panel === 'nav' ? null : 'nav')} data-testid="toggle-nav"><LayoutGrid className="h-4 w-4" /></button>
          <span aria-hidden className="flex h-6 w-6 shrink-0 items-center justify-center rounded bg-brand text-[13px] font-bold text-ink-900">F</span>
          <div className="min-w-0 leading-tight">
            <p className="truncate text-[13.5px] font-semibold text-ink-900">{a.name}</p>
            <p className="tabular truncate text-[11.5px] text-ink-500">Candidate <span data-testid="exam-candidate-id">{student.id}</span></p>
          </div>
          <div className="ml-auto flex items-center gap-3 text-[12.5px]">
            {DEMO_MODE && <DemoBadge label="Demo mode" className="hidden sm:inline-flex" />}
            <Dot tone={events === 0 ? 'ok' : 'warn'} className="hidden md:inline-flex" title="Browser-level monitoring is active. Events are reviewed by a person.">{events === 0 ? 'Monitored session' : `${events} event${events > 1 ? 's' : ''} recorded`}</Dot>
            <Dot tone={online ? 'ok' : 'bad'} data-testid="network-status" className="hidden sm:inline-flex">{online ? 'Online' : 'Offline'}</Dot>
            <span role="timer" aria-label="Time remaining" data-testid="exam-timer" className={cn('tabular inline-flex h-8 min-w-[76px] items-center justify-center rounded-md border px-2.5 text-[15px] font-semibold', low ? 'border-danger bg-danger-soft text-danger' : 'border-line-strong bg-white text-ink-900')}>{timeText}</span>
            <Button variant="dark" size="sm" onClick={() => setConfirm(true)} loading={!!submitting} data-testid="submit-exam">Submit</Button>
            <button type="button" className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-line text-ink-700 lg:hidden" aria-label="Proctoring panel" aria-expanded={panel === 'proctor'} onClick={() => setPanel(panel === 'proctor' ? null : 'proctor')} data-testid="toggle-proctor"><Video className="h-4 w-4" /></button>
          </div>
        </div>
        {notice && <div className="border-t border-amber-200 bg-warning-soft px-4 py-1.5 text-center text-[12.5px] text-amber-900" role="alert" data-testid="security-notice"><AlertTriangle className="mr-1.5 inline h-3.5 w-3.5" />Security event recorded: {EVENT_LABEL[notice.type] ?? notice.type}. Please stay on this screen.</div>}
        {!online && <div className="border-t border-red-200 bg-danger-soft px-4 py-1.5 text-center text-[12.5px] text-danger" role="alert">You are offline. Keep answering: your answers are saved on this device and will sync when the connection returns. The timer keeps running.</div>}
        <span className="sr-only" aria-live="polite">{low && remaining > 0 ? (remaining < 60_000 ? 'Less than one minute remaining' : 'Less than five minutes remaining') : ''}</span>
      </header>

      <div className="relative flex min-h-0 flex-1">
        {panel && <button type="button" aria-label="Close panel" className="absolute inset-0 z-10 bg-ink-900/30 lg:hidden" onClick={() => setPanel(null)} />}

        {/* ---- question navigation */}
        <aside aria-label="Question navigation" className={cn('scroll-thin z-20 w-[248px] shrink-0 flex-col overflow-y-auto border-r border-line bg-white xl:w-[264px]', panel === 'nav' ? 'absolute inset-y-0 left-0 flex' : 'hidden lg:flex')}>
          <div className="border-b border-line px-4 py-3">
            <div className="flex items-center justify-between text-[12.5px]"><span className="font-medium text-ink-900">Questions</span><span className="tabular text-ink-500" data-testid="progress-count">{answered} of {qs.length} answered</span></div>
            <div className="mt-2 h-1 overflow-hidden rounded-full bg-line"><div className="h-full bg-brand transition-all" style={{ width: `${(answered / qs.length) * 100}%` }} /></div>
            <dl className="mt-3 grid grid-cols-3 divide-x divide-line rounded-md border border-line text-center">
              {([['Answered', answered, 'count-answered'], ['Unanswered', unanswered, 'count-unanswered'], ['Marked', marked.length, 'count-marked']] as const).map(([l, v, t]) => <div key={l} className="px-1 py-1.5"><dd className="tabular text-[15px] font-semibold text-ink-900" data-testid={t}>{v}</dd><dt className="text-[11px] text-ink-500">{l}</dt></div>)}
            </dl>
          </div>
          <div className="px-4 py-3">
            <label className="block text-[12px] text-ink-500" htmlFor="subject-filter">Subject</label>
            <select id="subject-filter" value={subject} onChange={(e) => setSubject(e.target.value)} data-testid="subject-filter" className="mt-1 h-9 w-full rounded-md border border-line-strong bg-white px-2 text-[13px] text-ink-900 focus:border-ink-900 focus:outline-none focus:ring-2 focus:ring-brand/40">
              <option value="">All subjects ({qs.length})</option>
              {subjects.map((sName) => <option key={sName} value={sName}>{sName} ({qs.filter((x) => x.subject === sName).length})</option>)}
            </select>
            <div className="mt-3 grid grid-cols-6 gap-1.5" role="navigation" aria-label="Question numbers">
              {qs.map((x, i) => {
                if (subject && x.subject !== subject) return null;
                const isA = !!answers[x.qid]?.length, isM = marked.includes(x.qid), isC = i === idx;
                const state = isC ? 'current' : isM ? 'marked' : isA ? 'answered' : 'unanswered';
                return <button key={x.qid} type="button" onClick={() => { go(i); setPanel(null); }} data-testid={`grid-${i + 1}`} data-state={state} aria-label={`Question ${i + 1}, ${isC ? 'current' : isM ? 'marked for review' : isA ? 'answered' : 'unanswered'}`} aria-current={isC ? 'true' : undefined}
                  className={cn('tabular relative h-8 rounded border text-[12.5px] font-medium transition-colors', isC ? 'border-ink-900 bg-brand text-ink-900' : isM ? 'border-review bg-review-soft text-review' : isA ? 'border-ink bg-ink text-white' : 'border-line-strong bg-white text-ink-700 hover:bg-surface')}>{i + 1}{isM && isA && !isC && <span className="absolute right-0.5 top-0.5 h-1.5 w-1.5 rounded-full bg-ink" />}</button>;
              })}
            </div>
          </div>
          <ul className="mt-auto grid grid-cols-2 gap-x-3 gap-y-1.5 border-t border-line px-4 py-3 text-[11.5px] text-ink-500">
            {[['border-ink bg-ink', 'Answered'], ['border-ink-900 bg-brand', 'Current'], ['border-review bg-review-soft', 'Marked'], ['border-line-strong bg-white', 'Unanswered']].map(([c, l]) => <li key={l} className="flex items-center gap-1.5"><span className={cn('h-2.5 w-2.5 rounded-sm border', c)} />{l}</li>)}
          </ul>
        </aside>

        {/* ---- question */}
        <main className="flex min-w-0 flex-1 flex-col bg-white">
          <div className="flex shrink-0 flex-wrap items-center gap-x-3 gap-y-1 border-b border-line px-5 py-2.5 lg:px-8">
            <p className="text-[13px] font-semibold text-ink-900">Question <span data-testid="question-number">{idx + 1}</span> <span className="font-normal text-ink-500">of {qs.length}</span></p>
            <span className="text-ink-300">/</span>
            <p className="text-[13px] text-ink-700" data-testid="question-subject">{q.subject}</p>
            <span className="tabular text-[12.5px] text-ink-500">{q.marks} mark{q.marks === 1 ? '' : 's'}</span>
            {curMarked && <span className="rounded border border-review/30 bg-review-soft px-1.5 py-px text-[11.5px] font-medium text-review">Marked for review</span>}
            <div className="ml-auto flex items-center gap-1">
              {a.calculatorAllowed && <Button variant="ghost" size="sm" onClick={() => setCalc((c) => !c)} data-testid="open-calculator"><CalcIcon className="h-4 w-4" /><span className="hidden xl:inline">Calculator</span><span className="sr-only xl:hidden">Calculator</span></Button>}
              <Button variant="ghost" size="sm" onClick={() => setShowRules(true)} data-testid="open-instructions"><FileText className="h-4 w-4" /><span className="hidden xl:inline">Instructions</span><span className="sr-only xl:hidden">Instructions</span></Button>
            </div>
          </div>

          <div className="scroll-thin min-h-0 flex-1 overflow-y-auto px-5 py-6 lg:px-8" ref={scrollRef}>
            <div className="mx-auto max-w-[760px]">
              <p className="whitespace-pre-line text-[15.5px] leading-[1.65] text-ink-900" data-testid="question-text">{q.text}</p>
              {q.table && (
                <div className="scroll-thin mt-4 overflow-x-auto rounded-md border border-line">
                  <table className="w-full text-[13px]"><thead><tr className="bg-surface">{q.table.headers.map((hd) => <th key={hd} className="tabular px-3 py-2 text-left text-[12px] font-medium text-ink-700">{hd}</th>)}</tr></thead>
                    <tbody>{q.table.rows.map((r, ri) => <tr key={ri} className="border-t border-line">{r.map((c, ci) => <td key={ci} className={cn('tabular px-3 py-2', ci === 0 ? 'font-medium text-ink-900' : 'text-ink-700')}>{c}</td>)}</tr>)}</tbody></table>
                </div>
              )}
              <fieldset className="mt-6 space-y-2">
                <legend className="mb-2 text-[12.5px] text-ink-500">{q.type === 'MULTIPLE' ? 'Select all that apply' : 'Select one answer'}</legend>
                {q.options.map((opt, i) => {
                  const on = (answers[q.qid] ?? []).includes(i);
                  return (
                    <label key={i} data-testid={`option-${i}`} className={cn('flex cursor-pointer items-start gap-3 rounded-md border px-3.5 py-3 text-[14.5px] transition-colors', on ? 'border-ink-900 bg-brand-50' : 'border-line-strong bg-white hover:bg-surface')}>
                      <input type={q.type === 'MULTIPLE' ? 'checkbox' : 'radio'} name={`q-${q.qid}`} checked={on} onChange={() => choose(i)} className="sr-only" />
                      <span aria-hidden className={cn('tabular mt-px flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded border text-[12px] font-semibold', on ? 'border-ink-900 bg-brand text-ink-900' : 'border-line-strong text-ink-500')}>{String.fromCharCode(65 + i)}</span>
                      <span className="leading-relaxed text-ink-900">{opt}</span>
                    </label>
                  );
                })}
              </fieldset>
              {submitError && <Alert tone="error" className="mt-5" title="Submission problem">{submitError}</Alert>}
            </div>
          </div>

          <div className="flex shrink-0 items-center justify-between gap-2 border-t border-line px-3 py-2.5 sm:px-5 xl:px-8">
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={toggleMark} data-testid="mark-review" aria-pressed={curMarked}>{curMarked ? <BookmarkCheck className="h-4 w-4 text-review" /> : <Bookmark className="h-4 w-4" />}<span className="whitespace-nowrap">{curMarked ? 'Unmark' : 'Mark for Review'}</span></Button>
              <Button variant="ghost" size="sm" onClick={() => setAnswer(q.qid, [])} disabled={!answers[q.qid]?.length} data-testid="clear-response"><Eraser className="h-4 w-4" /><span className="hidden whitespace-nowrap sm:inline">Clear<span className="hidden xl:inline"> Response</span></span><span className="sr-only sm:hidden">Clear response</span></Button>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => go(idx - 1)} disabled={idx === 0} data-testid="prev"><ChevronLeft className="h-4 w-4" /><span className="hidden sm:inline">Previous</span><span className="sr-only sm:hidden">Previous</span></Button>
              {idx < qs.length - 1 ? <Button variant="primary" size="sm" onClick={() => { pushSave(); go(idx + 1); }} data-testid="save-next"><span className="whitespace-nowrap">Save and Next</span><ChevronRight className="h-4 w-4" /></Button> : <Button variant="primary" size="sm" onClick={() => { pushSave(); setConfirm(true); }} data-testid="review-submit">Save and Review</Button>}
            </div>
          </div>
        </main>

        {/* ---- proctoring */}
        <aside aria-label="Proctoring" className={cn('scroll-thin z-20 w-[248px] shrink-0 flex-col overflow-y-auto border-l border-line bg-white xl:w-[280px]', panel === 'proctor' ? 'absolute inset-y-0 right-0 flex' : 'hidden lg:flex')}>
          <div className="border-b border-line p-3">
            <div className="relative aspect-[4/3] overflow-hidden rounded-md bg-ink-900">
              <video ref={videoRef} muted playsInline autoPlay className={cn('h-full w-full -scale-x-100 object-cover', cam !== 'on' && 'hidden')} aria-label="Your webcam preview" data-testid="webcam-preview" />
              {cam !== 'on' && <div className="flex h-full flex-col items-center justify-center gap-1.5 px-3 text-center text-white/60"><VideoOff className="h-5 w-5" /><p className="text-[12px]">{cam === 'lost' ? 'Camera disconnected' : cam === 'muted' ? 'Camera feed interrupted' : 'Camera not enabled'}</p></div>}
              {cam === 'on' && <span className="absolute left-1.5 top-1.5 inline-flex items-center gap-1.5 rounded bg-black/60 px-1.5 py-0.5 text-[11px] text-white"><span className="h-1.5 w-1.5 rounded-full bg-red-500" />Self-view</span>}
            </div>
            <dl className="mt-3 space-y-1.5 text-[12.5px]">
              <Row label="Camera"><Dot tone={cam === 'on' ? 'ok' : cam === 'off' ? 'idle' : 'bad'} data-testid="camera-status">{cam === 'on' ? 'Connected' : cam === 'lost' ? 'Disconnected' : cam === 'muted' ? 'Interrupted' : 'Not enabled'}</Dot></Row>
              <Row label="Microphone"><Dot tone={mic === 'on' ? 'ok' : mic === 'off' ? 'idle' : 'bad'} data-testid="mic-status">{mic === 'on' ? 'Connected' : mic === 'lost' ? 'Disconnected' : mic === 'muted' ? 'Muted' : 'Not enabled'}</Dot></Row>
              <Row label="Full screen"><span className="text-ink-900">{fsState}</span></Row>
              <Row label="Secure browser"><span className="text-ink-500">Not in use</span></Row>
            </dl>
          </div>
          <div className="flex-1 p-3">
            <div className="flex items-center justify-between text-[12.5px]"><p className="font-medium text-ink-900">Security alerts</p><span className="tabular text-ink-500"><span data-testid="security-count">{events}</span> recorded</span></div>
            {alerts.length === 0 ? <p className="mt-2 text-[12.5px] text-ink-500">No alerts in this session.</p> : (
              <ul className="mt-2 divide-y divide-line rounded-md border border-line" data-testid="security-alerts">
                {alerts.map((e) => <li key={e.id} className="flex items-start gap-2 px-2.5 py-1.5 text-[12px]"><span className={cn('mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full', e.severity === 'HIGH' || e.severity === 'CRITICAL' ? 'bg-danger' : 'bg-warning')} /><span className="min-w-0 flex-1 truncate text-ink-900" title={e.detail}>{EVENT_LABEL[e.type] ?? e.type}</span><span className="tabular shrink-0 text-ink-500">{new Date(e.at).toLocaleTimeString('en-IN', { hour12: false, timeZone: 'Asia/Kolkata' })}</span></li>)}
              </ul>
            )}
          </div>
          <p className="border-t border-line px-3 py-2.5 text-[11.5px] leading-snug text-ink-500">Alerts are reviewed by a person and are not proof of malpractice. {DEMO_MODE ? 'Demo: the camera and microphone feeds are not recorded or uploaded, and no AI analysis runs.' : ''}</p>
        </aside>
      </div>

      {/* ---- status bar */}
      <footer className="z-30 flex h-8 shrink-0 items-center gap-4 border-t border-line bg-white px-3 text-[12px] text-ink-500 sm:px-4">
        <p className="flex min-w-0 items-center gap-1.5" data-testid="last-saved" data-save={save}><span className={cn('h-1.5 w-1.5 shrink-0 rounded-full', save === 'offline' ? 'bg-warning' : save === 'saving' ? 'bg-ink-300' : 'bg-success')} /><span className="truncate">{saveText}</span></p>
        <p className="tabular ml-auto hidden sm:block">{answered} answered, {unanswered} unanswered, {marked.length} marked</p>
        <p className="tabular hidden md:block">{Math.round((answered / qs.length) * 100)}% complete</p>
        <Dot tone={online ? 'ok' : 'bad'}>{online ? 'Connected' : 'Offline'}</Dot>
      </footer>

      <Calculator open={calc} onClose={() => setCalc(false)} />

      <Dialog open={confirm} onClose={() => setConfirm(false)} title="Submit your assessment?" description="You have one attempt. After submitting you cannot change your answers."
        footer={<><Button variant="outline" onClick={() => setConfirm(false)}>Keep working</Button><Button variant="primary" onClick={() => submit(false)} data-testid="confirm-submit">Submit now</Button></>}>
        <dl className="grid grid-cols-3 divide-x divide-line rounded-md border border-line text-center">
          {[['Answered', answered], ['Unanswered', unanswered], ['Marked for review', marked.length]].map(([l, v]) => <div key={l as string} className="px-2 py-3"><dd className="tabular text-xl font-semibold text-ink-900">{v}</dd><dt className="mt-0.5 text-[12px] text-ink-500">{l}</dt></div>)}
        </dl>
        {unanswered > 0 && <Alert tone="warning" className="mt-4">{unanswered} question{unanswered > 1 ? 's are' : ' is'} unanswered. {a.negativeMarking > 0 ? '' : 'There is no negative marking.'}</Alert>}
        <p className="mt-3 text-[12.5px] text-ink-500">Time remaining: <span className="tabular font-medium text-ink-900">{timeText}</span></p>
      </Dialog>

      <Dialog open={showRules} onClose={() => setShowRules(false)} title="Examination instructions" footer={<Button variant="dark" onClick={() => setShowRules(false)}>Back to assessment</Button>}>
        <ol className="space-y-2 text-[13.5px] leading-relaxed text-ink-700">{EXAM_RULES.map((r, i) => <li key={r} className="flex gap-2"><span className="tabular font-medium text-ink-900">{i + 1}.</span>{r}</li>)}</ol>
        <p className="mt-3 text-[12.5px] text-ink-500">The timer continues while this window is open.</p>
      </Dialog>

      <Dialog open={warn} onClose={() => setWarn(false)} title="Security warning" footer={<Button variant="dark" onClick={() => setWarn(false)} data-testid="ack-warning">I understand</Button>}>
        <p className="text-[13.5px] leading-relaxed text-ink-700">{events} security events have been recorded in this attempt. Please stay in full screen on this tab. If events continue, your attempt will be sent for a manual review before your report is released.</p>
        <p className="mt-2 text-[12.5px] text-ink-500">This is a warning, not a penalty. Your score is not affected by this message.</p>
      </Dialog>

      {needFs && !submitting && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink-900/85 p-6" role="alertdialog" aria-modal="true" aria-label="Return to full screen">
          <Card className="max-w-sm p-6 text-center"><Maximize className="mx-auto h-7 w-7 text-ink-900" /><h2 className="mt-3 text-[16px] font-semibold text-ink-900">Return to full screen to continue</h2><p className="mt-1.5 text-[13px] text-ink-500">The assessment must stay in full screen. The timer is still running.</p>
            <Button variant="primary" className="mt-4" onClick={async () => { const ok = await enterFullscreen(); if (!ok) record('FULLSCREEN_EXIT', 'Full screen could not be restored in this browser.', 'fs-unavailable'); setNeedFs(false); }} data-testid="reenter-fullscreen">Enter full screen</Button></Card>
        </div>
      )}
      {submitting && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-white/95" role="status"><div className="text-center"><div className="mx-auto h-7 w-7 animate-spin rounded-full border-2 border-line border-t-ink-900" /><p className="mt-4 text-[14px] font-medium text-ink-900">{submitting === 'auto' ? 'Time is up. Submitting your answers…' : 'Submitting your assessment…'}</p><p className="mt-1 text-[13px] text-ink-500">Please do not close this window.</p></div></div>
      )}
    </div>
  );
}

const DOT = { ok: 'bg-success', warn: 'bg-warning', bad: 'bg-danger', idle: 'bg-ink-300' } as const;
function Dot({ tone, children, className, ...rest }: { tone: keyof typeof DOT; children: React.ReactNode; className?: string } & React.HTMLAttributes<HTMLSpanElement>) {
  return <span className={cn('inline-flex items-center gap-1.5 whitespace-nowrap', tone === 'bad' ? 'text-danger' : 'text-ink-700', className)} {...rest}><span aria-hidden className={cn('h-1.5 w-1.5 rounded-full', DOT[tone])} />{children}</span>;
}
function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return <div className="flex items-center justify-between gap-2"><dt className="text-ink-500">{label}</dt><dd>{children}</dd></div>;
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
