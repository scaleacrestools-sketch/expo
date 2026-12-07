'use client';
import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AlertTriangle, ArrowRight, Camera, Check, CircleDashed, Loader2, Mic, MinusCircle, ShieldCheck, X } from 'lucide-react';
import { Alert, Button, Card, Checkbox, DemoBadge, PageHeader, buttonClass } from '@/components/ui';
import { ReportLocked, StudentGate } from '@/components/assessment/student-bits';
import { journeyState } from '@/hooks/use-student';
import { DEMO_MODE } from '@/config/app';
import { EXAM_RULES } from '@/config/program';
import { enterFullscreen, getStream, mergeIntoStream, requestMedia, setStream } from '@/features/proctoring/media';
import { startAttempt } from '@/features/assessments/client';
import { beginAttempt } from '@/services/mock/actions';
import { cn } from '@/lib/utils';
import type { DemoDB, Student } from '@/types';

type St = 'pending' | 'running' | 'pass' | 'warn' | 'fail' | 'skipped';
const STEPS = [
  ['browser', 'Browser compatibility'], ['os', 'Operating system'], ['internet', 'Internet connectivity'], ['camPermission', 'Webcam permission'],
  ['camPreview', 'Webcam preview'], ['micPermission', 'Microphone permission'], ['micActivity', 'Microphone activity check'], ['secureBrowser', 'Secure browser status'],
  ['identity', 'Candidate identity verification'], ['rules', 'Examination rules acceptance'], ['consent', 'Proctoring consent'], ['start', 'Start Assessment'],
] as const;
type Key = (typeof STEPS)[number][0];
const DONE: St[] = ['pass', 'warn', 'skipped'];

function StepIcon({ st }: { st: St }) {
  if (st === 'pass') return <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-success text-white"><Check className="h-3.5 w-3.5" /></span>;
  if (st === 'warn') return <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-warning text-white"><AlertTriangle className="h-3.5 w-3.5" /></span>;
  if (st === 'fail') return <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-danger text-white"><X className="h-3.5 w-3.5" /></span>;
  if (st === 'skipped') return <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-ink-300 text-white"><MinusCircle className="h-3.5 w-3.5" /></span>;
  if (st === 'running') return <Loader2 className="h-6 w-6 shrink-0 animate-spin text-ink-500" />;
  return <CircleDashed className="h-6 w-6 shrink-0 text-ink-300" />;
}

function DeviceCheck({ db, student }: { db: DemoDB; student: Student }) {
  const router = useRouter();
  const p = db.settings.proctoring;
  const [st, setSt] = React.useState<Record<Key, St>>(() => Object.fromEntries(STEPS.map(([k]) => [k, 'pending'])) as Record<Key, St>);
  const [detail, setDetail] = React.useState<Partial<Record<Key, string>>>({});
  const [agreeDevices, setAgreeDevices] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const [level, setLevel] = React.useState(0);
  const [micWaited, setMicWaited] = React.useState(false);
  const [photo, setPhoto] = React.useState('');
  const [idConfirm, setIdConfirm] = React.useState(false);
  const [rulesOk, setRulesOk] = React.useState(false);
  const [consentOk, setConsentOk] = React.useState(false);
  const [error, setError] = React.useState('');
  const videoRef = React.useRef<HTMLVideoElement>(null);
  const set = (k: Key, s: St, d?: string) => { setSt((x) => ({ ...x, [k]: s })); if (d !== undefined) setDetail((x) => ({ ...x, [k]: d })); };
  const current = STEPS.find(([k]) => !DONE.includes(st[k]))?.[0] ?? 'start';

  // Steps 1 to 3 need no permissions, so they run automatically.
  React.useEffect(() => {
    let cancelled = false;
    (async () => {
      set('browser', 'running');
      const feats = { media: !!navigator.mediaDevices?.getUserMedia, fullscreen: !!document.documentElement.requestFullscreen, channel: 'BroadcastChannel' in window, storage: (() => { try { localStorage.setItem('_t', '1'); localStorage.removeItem('_t'); return true; } catch { return false; } })() };
      const missing = Object.entries(feats).filter(([, v]) => !v).map(([k]) => k);
      await new Promise((r) => setTimeout(r, 350)); if (cancelled) return;
      set('browser', !feats.storage ? 'fail' : missing.length ? 'warn' : 'pass', missing.length ? `Missing: ${missing.join(', ')}. Use the latest Chrome, Edge or Firefox.` : 'Your browser supports everything the assessment needs.');
      set('os', 'running');
      const ua = navigator.userAgent; const mobile = /Android|iPhone|iPad|iPod|Mobile/i.test(ua) || (navigator.maxTouchPoints > 1 && window.innerWidth < 900);
      const os = /Windows/i.test(ua) ? 'Windows' : /Mac OS X/i.test(ua) ? 'macOS' : /CrOS/i.test(ua) ? 'ChromeOS' : /Linux/i.test(ua) ? 'Linux' : 'Unknown';
      await new Promise((r) => setTimeout(r, 250)); if (cancelled) return;
      set('os', mobile ? 'warn' : 'pass', mobile ? 'A phone or tablet was detected. A laptop or desktop is strongly recommended.' : `${os} detected on a desktop-class device.`);
      set('internet', 'running');
      const t0 = performance.now(); let ok = navigator.onLine; let ms = 0;
      try { const r = await fetch('/api/attempts/time', { cache: 'no-store' }); ok = ok && r.ok; ms = Math.round(performance.now() - t0); } catch { ok = false; }
      if (cancelled) return;
      set('internet', !ok ? 'fail' : ms > 1500 ? 'warn' : 'pass', !ok ? 'The server could not be reached. Check your connection and retry.' : ms > 1500 ? `Connected, but slow (${ms} ms). Move closer to your router if you can.` : `Connected. Server response in ${ms} ms.`);
    })();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  React.useEffect(() => { const v = videoRef.current; const s = getStream(); if (v && s && v.srcObject !== s) { v.srcObject = s; v.play().catch(() => {}); } });

  // Microphone level meter, running only while the activity step is open.
  React.useEffect(() => {
    if (st.micPermission !== 'pass' || DONE.includes(st.micActivity)) return;
    const s = getStream(); if (!s || s.getAudioTracks().length === 0) return;
    const Ctx: typeof AudioContext = window.AudioContext ?? (window as any).webkitAudioContext; if (!Ctx) { set('micActivity', 'warn', 'Audio level could not be measured in this browser.'); return; }
    const ctx = new Ctx(); const src = ctx.createMediaStreamSource(new MediaStream(s.getAudioTracks())); const an = ctx.createAnalyser(); an.fftSize = 512; src.connect(an);
    const buf = new Uint8Array(an.fftSize); let raf = 0; let hits = 0;
    const tick = () => {
      an.getByteTimeDomainData(buf); let sum = 0; for (const b of buf) sum += ((b - 128) / 128) ** 2;
      const rms = Math.sqrt(sum / buf.length); setLevel(Math.min(1, rms * 6));
      if (rms > 0.02) hits++;
      if (hits > 12) { set('micActivity', 'pass', 'Your microphone is picking up sound.'); return; }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    const t = setTimeout(() => setMicWaited(true), 7000);
    return () => { cancelAnimationFrame(raf); clearTimeout(t); ctx.close().catch(() => {}); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [st.micPermission, st.micActivity]);

  React.useEffect(() => { if (st.micActivity !== 'pending' && DONE.includes(st.micActivity) && st.secureBrowser === 'pending') set('secureBrowser', 'skipped', 'Not required for this preview. In production the assessment opens only inside Safe Exam Browser and the server verifies its configuration key.'); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [st.micActivity]);

  const allowCamera = async () => {
    setBusy(true); set('camPermission', 'running');
    const r = await requestMedia({ video: true }); setBusy(false);
    if (!r.ok) { set('camPermission', 'fail', r.message); return; }
    setStream(r.stream); set('camPermission', 'pass', 'Camera access granted.');
  };
  const allowMic = async () => {
    setBusy(true); set('micPermission', 'running');
    const r = await requestMedia({ audio: true }); setBusy(false);
    if (!r.ok) { set('micPermission', 'fail', r.message); return; }
    mergeIntoStream(r.stream); set('micPermission', 'pass', 'Microphone access granted.');
  };
  const skipCamera = () => { set('camPermission', 'skipped', 'Skipped in preview. Production requires a working webcam.'); set('camPreview', 'skipped', 'No camera in this session.'); };
  const skipMic = () => { set('micPermission', 'skipped', 'Skipped in preview. Production requires a working microphone.'); set('micActivity', 'skipped', 'No microphone in this session.'); };
  const capture = () => {
    const v = videoRef.current; if (!v || !v.videoWidth) return;
    const c = document.createElement('canvas'); c.width = 240; c.height = Math.round((240 * v.videoHeight) / v.videoWidth);
    c.getContext('2d')?.drawImage(v, 0, 0, c.width, c.height); setPhoto(c.toDataURL('image/jpeg', 0.7));
  };

  const start = async () => {
    setError(''); setBusy(true);
    const fs = p.requireFullscreen ? await enterFullscreen() : true;      // must be requested inside the click
    const r = await startAttempt(db, student);
    if (!r.ok) { setBusy(false); setError(r.code === 'ACTIVE_SESSION' ? 'An assessment session is already active for your account. Close it in the other tab or device, or resume it from your dashboard.' : r.message); return; }
    const deviceCheck = Object.fromEntries(STEPS.filter(([k]) => k !== 'start').map(([k]) => [k, st[k] === 'pending' || st[k] === 'running' ? 'skipped' : st[k]])) as Record<string, 'pass' | 'warn' | 'fail' | 'skipped'>;
    deviceCheck.fullscreen = fs ? 'pass' : 'warn';
    beginAttempt(student.id, r.data, deviceCheck);
    router.replace('/student/assessment/exam');
  };

  const hasCam = st.camPermission === 'pass';
  const blocked = st.browser === 'fail' || st.internet === 'fail';
  const panel = () => {
    if (blocked) return <Alert tone="error" title="We could not complete the basic checks">{detail.browser && st.browser === 'fail' ? detail.browser : detail.internet} <button className="font-semibold underline" onClick={() => window.location.reload()}>Retry</button></Alert>;
    switch (current) {
      case 'browser': case 'os': case 'internet': return <p className="flex items-center gap-2 text-sm text-ink-500"><Loader2 className="h-4 w-4 animate-spin" />Checking your browser, device and connection…</p>;
      case 'camPermission': return (<>
        <h2 className="text-lg font-bold">Why we need your camera and microphone</h2>
        <ul className="mt-3 space-y-2 text-sm leading-relaxed text-ink-700">
          <li className="flex gap-2.5"><Camera className="mt-0.5 h-4 w-4 shrink-0 text-ink-400" />Your webcam confirms that you are the person taking the assessment and that you stay present.</li>
          <li className="flex gap-2.5"><Mic className="mt-0.5 h-4 w-4 shrink-0 text-ink-400" />Your microphone status confirms the device stays connected during the test.</li>
          <li className="flex gap-2.5"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-ink-400" />Monitoring is used only to keep the assessment fair. Flags are reviewed by a person and evidence is deleted after {db.settings.privacy.evidenceRetentionDays} days.</li>
        </ul>
        {DEMO_MODE && <Alert tone="info" className="mt-4">Preview build: your camera feed is shown only to you on this screen. Nothing is recorded, uploaded or stored.</Alert>}
        <label className="mt-4 flex cursor-pointer items-start gap-3 text-sm text-ink-900"><Checkbox checked={agreeDevices} onChange={(e) => setAgreeDevices(e.target.checked)} className="mt-0.5" data-testid="agree-devices" /><span>I understand why access is needed and agree to turn on my camera and microphone for this assessment.</span></label>
        {st.camPermission === 'fail' && <Alert tone="error" className="mt-4" title="Camera could not be started">{detail.camPermission} Check that no other app is using the camera, then try again.</Alert>}
        <div className="mt-5 flex flex-wrap gap-3">
          <Button variant="primary" disabled={!agreeDevices} loading={busy} onClick={allowCamera} data-testid="allow-camera"><Camera className="h-4 w-4" />{st.camPermission === 'fail' ? 'Try again' : 'Allow camera'}</Button>
          {DEMO_MODE && <Button variant="outline" onClick={skipCamera} data-testid="skip-camera">Continue without camera (preview only)</Button>}
        </div>
        {!DEMO_MODE && p.requireWebcam && st.camPermission === 'fail' && <p className="mt-3 text-[12.5px] text-ink-500">A working webcam is required. Contact support if you need an accommodation.</p>}
      </>);
      case 'camPreview': return (<>
        <h2 className="text-lg font-bold">Check your webcam preview</h2>
        <p className="mt-1 text-sm text-ink-500">Sit facing the camera in a well-lit room. Your full face should be clearly visible.</p>
        <Button variant="primary" className="mt-4" onClick={() => set('camPreview', 'pass', 'Preview confirmed by candidate.')} data-testid="confirm-preview">I can see myself clearly</Button>
      </>);
      case 'micPermission': return (<>
        <h2 className="text-lg font-bold">Allow your microphone</h2>
        <p className="mt-1 text-sm text-ink-500">Your browser will ask for permission. Audio is not recorded in this preview.</p>
        {st.micPermission === 'fail' && <Alert tone="error" className="mt-4" title="Microphone could not be started">{detail.micPermission}</Alert>}
        <div className="mt-4 flex flex-wrap gap-3"><Button variant="primary" loading={busy} onClick={allowMic} data-testid="allow-mic"><Mic className="h-4 w-4" />{st.micPermission === 'fail' ? 'Try again' : 'Allow microphone'}</Button>{DEMO_MODE && <Button variant="outline" onClick={skipMic} data-testid="skip-mic">Continue without microphone (preview only)</Button>}</div>
      </>);
      case 'micActivity': return (<>
        <h2 className="text-lg font-bold">Say a few words</h2>
        <p className="mt-1 text-sm text-ink-500">Speak normally. The bar should move when the microphone hears you.</p>
        <div className="mt-4 h-3 w-full max-w-sm overflow-hidden rounded-full bg-line" role="meter" aria-label="Microphone level" aria-valuenow={Math.round(level * 100)} aria-valuemin={0} aria-valuemax={100}><div className="h-full rounded-full bg-success transition-[width] duration-75" style={{ width: `${Math.round(level * 100)}%` }} /></div>
        {micWaited && <div className="mt-4"><p className="text-[13px] text-ink-500">No sound detected yet. Check that the right microphone is selected and not muted.</p><Button variant="outline" size="sm" className="mt-2" onClick={() => set('micActivity', 'warn', 'No sound detected during the check.')}>Continue anyway</Button></div>}
      </>);
      case 'secureBrowser': return <p className="flex items-center gap-2 text-sm text-ink-500"><Loader2 className="h-4 w-4 animate-spin" />Checking secure browser status…</p>;
      case 'identity': return (<>
        <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="text-lg font-bold">Confirm your identity</h2>{DEMO_MODE && <DemoBadge label="Simulated ID check" />}</div>
        <dl className="mt-3 grid gap-2 rounded-lg border border-line bg-surface/60 p-4 text-sm sm:grid-cols-2"><div><dt className="text-ink-500">Name</dt><dd className="font-semibold text-ink-900">{student.name}</dd></div><div><dt className="text-ink-500">Candidate ID</dt><dd className="tabular font-semibold text-ink-900">{student.id}</dd></div></dl>
        {hasCam && <div className="mt-4 flex items-center gap-4">{photo ? <img src={photo} alt="Captured verification snapshot" className="h-20 rounded-lg border border-line" /> : <div className="flex h-20 w-28 items-center justify-center rounded-lg border border-dashed border-line text-[12px] text-ink-400">No snapshot</div>}<div><Button variant="outline" size="sm" onClick={capture} data-testid="capture-photo"><Camera className="h-4 w-4" />{photo ? 'Retake snapshot' : 'Take verification snapshot'}</Button><p className="mt-1.5 max-w-xs text-[12px] text-ink-400">The snapshot stays in this tab and is discarded when you leave. Production matches it against your photo ID.</p></div></div>}
        <label className="mt-4 flex cursor-pointer items-start gap-3 text-sm text-ink-900"><Checkbox checked={idConfirm} onChange={(e) => setIdConfirm(e.target.checked)} className="mt-0.5" data-testid="confirm-identity" /><span>I confirm that I am {student.name} and that I will take this assessment myself.</span></label>
        <Button variant="primary" className="mt-4" disabled={!idConfirm || (hasCam && !photo)} onClick={() => set('identity', hasCam ? 'pass' : 'warn', hasCam ? 'Identity confirmed with a snapshot.' : 'Confirmed by declaration only (no camera).')} data-testid="identity-next">Continue</Button>
      </>);
      case 'rules': return (<>
        <h2 className="text-lg font-bold">Accept the examination rules</h2>
        <ol className="scroll-thin mt-3 max-h-56 space-y-2 overflow-auto rounded-lg border border-line bg-surface/60 p-4 text-[13.5px] leading-relaxed text-ink-700">{EXAM_RULES.map((r, i) => <li key={r} className="flex gap-2"><span className="tabular font-semibold text-ink-900">{i + 1}.</span>{r}</li>)}</ol>
        <label className="mt-4 flex cursor-pointer items-start gap-3 text-sm text-ink-900"><Checkbox checked={rulesOk} onChange={(e) => setRulesOk(e.target.checked)} className="mt-0.5" data-testid="accept-rules" /><span>I accept the examination rules.</span></label>
        <Button variant="primary" className="mt-4" disabled={!rulesOk} onClick={() => set('rules', 'pass', 'Rules accepted.')} data-testid="rules-next">Continue</Button>
      </>);
      case 'consent': return (<>
        <h2 className="text-lg font-bold">Proctoring consent</h2>
        <div className="mt-3 space-y-2 text-sm leading-relaxed text-ink-700">
          <p>During the assessment we monitor: your webcam and microphone status, and browser events such as switching tabs, losing window focus, leaving full screen, copy and paste attempts and loss of connection.</p>
          <p>Events are time-stamped and linked to your attempt. Authorised reviewers can see them. A flag is never treated as proof of malpractice, and you can appeal any decision.</p>
          <p className="text-[13px] text-ink-500">Limits of this check: browser monitoring cannot see or block other devices, screenshots or screen recording. Production examinations additionally use Safe Exam Browser.</p>
        </div>
        <label className="mt-4 flex cursor-pointer items-start gap-3 text-sm text-ink-900"><Checkbox checked={consentOk} onChange={(e) => setConsentOk(e.target.checked)} className="mt-0.5" data-testid="accept-consent" /><span>I consent to proctoring for the duration of this assessment as described above and in the <Link href="/privacy" target="_blank" className="underline">Privacy Policy</Link>.</span></label>
        <Button variant="primary" className="mt-4" disabled={!consentOk} onClick={() => set('consent', 'pass', 'Consent recorded.')} data-testid="consent-next">Continue</Button>
      </>);
      default: return (<>
        <h2 className="text-lg font-bold">You are ready to begin</h2>
        <p className="mt-1 text-sm text-ink-500">The {db.settings.assessment.durationMinutes}-minute timer starts on the server as soon as you click Start. {p.requireFullscreen ? 'The assessment opens in full screen.' : ''} This is your only attempt.</p>
        {STEPS.some(([k]) => st[k] === 'warn' || st[k] === 'skipped') && <Alert tone="warning" className="mt-4" title="Some checks need attention">{STEPS.filter(([k]) => st[k] === 'warn' || (st[k] === 'skipped' && k !== 'secureBrowser')).map(([, l]) => l).join(', ') || 'Secure browser is not required in this preview.'}</Alert>}
        {error && <Alert tone="error" className="mt-4">{error}</Alert>}
        <Button variant="primary" size="lg" className="mt-5" loading={busy} onClick={start} data-testid="begin-exam">Start Assessment<ArrowRight className="h-4 w-4" /></Button>
      </>);
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <PageHeader eyebrow="Step 2 of 3" title="Device verification" description="A quick check of your setup before the timer starts." actions={DEMO_MODE ? <DemoBadge label="Demo mode · simulated secure browser" /> : undefined} />
      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        <Card className="h-fit p-2">
          <ol>
            {STEPS.map(([k, label], i) => (
              <li key={k} className={cn('flex items-start gap-3 rounded-lg px-3 py-2.5', current === k && !blocked && 'bg-brand-50')} aria-current={current === k ? 'step' : undefined}>
                <StepIcon st={st[k]} />
                <div className="min-w-0"><p className={cn('text-[13.5px]', DONE.includes(st[k]) || current === k ? 'font-semibold text-ink-900' : 'text-ink-500')}><span className="tabular text-ink-400">{i + 1}.</span> {label}</p>{detail[k] && <p className="mt-0.5 text-[12px] leading-snug text-ink-500" data-testid={`detail-${k}`}>{detail[k]}</p>}</div>
              </li>
            ))}
          </ol>
        </Card>
        <div className="space-y-5">
          <Card className="p-6" data-testid={`panel-${current}`}>{panel()}</Card>
          {hasCam && (
            <Card className="p-4">
              <p className="mb-2 text-[12px] font-semibold uppercase tracking-wider text-ink-400">Your camera</p>
              <video ref={videoRef} muted playsInline autoPlay className="aspect-video w-full max-w-md -scale-x-100 rounded-lg bg-ink-900 object-cover" aria-label="Your webcam preview" />
            </Card>
          )}
          <details className="rounded-xl border border-line bg-white p-5 text-sm">
            <summary className="cursor-pointer font-semibold text-ink-900">Troubleshooting</summary>
            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-[13px] leading-relaxed text-ink-700">
              <li>Camera or microphone blocked: click the lock or camera icon in the address bar, choose Allow, then press Try again.</li>
              <li>Device in use: close video-calling apps such as Zoom, Teams or Meet and retry.</li>
              <li>No sound detected: choose the correct input in your system sound settings and unmute it.</li>
              <li>Slow connection: move closer to your router or switch to a wired or mobile hotspot connection.</li>
              <li>Still stuck or need an accommodation: write to {db.settings.privacy.supportEmail} before starting. Your access window can be extended for verified technical problems.</li>
            </ul>
          </details>
        </div>
      </div>
    </div>
  );
}

export default function DeviceCheckPage() {
  return (
    <StudentGate>
      {({ db, student }) => {
        const state = journeyState(student);
        if (state === 'IN_PROGRESS') return <Alert tone="warning" title="You already have an assessment in progress"><Link href="/student/assessment/exam" className={buttonClass('dark', 'sm', 'mt-2')}>Resume your assessment</Link></Alert>;
        if (state !== 'AVAILABLE') return <ReportLocked state={student.assessmentStatus === 'COMPLETED' ? 'COMPLETED' : state} />;
        return <DeviceCheck db={db} student={student} />;
      }}
    </StudentGate>
  );
}
