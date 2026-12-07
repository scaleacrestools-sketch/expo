'use client';
// Demo data service actions. Each function is the browser-side stand-in for a production
// API call; the function names map 1:1 to the endpoints documented in docs/API.md.
import type { AccessGrant, Application, AssessmentResult, Attempt, AuditLog, Booking, DemoDB, ExamQuestion, Note, ProctoringEvent, Question, Severity, Student, Attribution } from '@/types';
import { fire, processQueue } from '@/features/automation/engine';
import { stageGuard } from '@/features/crm/tags';
import { fmtDateTime, uid } from '@/lib/utils';
import { getDB, mutate } from './store';
import { refreshStudent } from './lifecycle';

export interface Actor { name: string; role: string }
const SYSTEM: Actor = { name: 'System', role: 'SYSTEM' };
const nowIso = () => new Date().toISOString();

export function audit(d: DemoDB, actor: Actor, action: string, entity: string, entityId?: string, detail?: string) {
  const log: AuditLog = { id: uid('aud'), at: nowIso(), actor: actor.name, role: actor.role, action, entity, entityId, detail };
  d.audit.unshift(log); if (d.audit.length > 600) d.audit.length = 600;
}
const find = (d: DemoDB, id: string) => d.students.find((s) => s.id === id);
function touch(d: DemoDB, s: Student, by: string, reason: string) { s.lastActivityAt = nowIso(); refreshStudent(d, s.id, by, reason); processQueue(d, Date.now()); }
function track(d: DemoDB, name: string, studentId?: string) {
  // Browser + server conversion events share a dedupe key so each conversion is counted once.
  const dedupeKey = `${name}:${studentId ?? 'anon'}`;
  for (const source of ['BROWSER', 'SERVER'] as const) d.trackingEvents.push({ id: uid('trk'), name, at: nowIso(), studentId, source, dedupeKey });
  if (d.trackingEvents.length > 800) d.trackingEvents.splice(0, d.trackingEvents.length - 800);
}

// ---------------------------------------------------------------- registration & payment
export interface NewStudent extends Omit<Student, 'paymentStatus' | 'assessmentStatus' | 'securityStatus' | 'crmStage' | 'priority' | 'tags' | 'notes' | 'createdAt' | 'lastActivityAt' | 'sample' | 'leadSource' | 'firstTouch' | 'lastTouch'> { firstTouch?: Attribution; lastTouch?: Attribution }

export function sourceFromAttribution(a?: Attribution): Student['leadSource'] {
  const src = (a?.utm_source || '').toLowerCase(), med = (a?.utm_medium || '').toLowerCase();
  if (a?.fbclid || /facebook|instagram|meta|fb|ig/.test(src)) return 'META_ADS';
  if (a?.gclid || a?.gbraid || a?.wbraid || (/google/.test(src) && /cpc|ppc|paid/.test(med))) return 'GOOGLE_ADS';
  if (/linkedin/.test(src)) return 'LINKEDIN_ADS';
  if (/referral|refer/.test(src) || /referral/.test(med)) return 'REFERRAL';
  return 'ORGANIC';
}

export function registerStudent(input: NewStudent) {
  mutate((d) => {
    if (find(d, input.id)) return;
    const s: Student = {
      ...input, leadSource: sourceFromAttribution(input.lastTouch ?? input.firstTouch),
      paymentStatus: 'PENDING', assessmentStatus: 'NOT_AVAILABLE', securityStatus: 'NA', crmStage: 'Registration Completed', priority: input.candidateType === 'WORKING_PROFESSIONAL' ? 'MEDIUM' : 'LOW',
      tags: [], notes: [], createdAt: nowIso(), lastActivityAt: nowIso(), sample: false,
    };
    d.students.unshift(s);
    fire(d, 'REGISTRATION_COMPLETED', s, Date.now());
    track(d, 'Lead', s.id); track(d, 'CompleteRegistration', s.id);
    audit(d, { name: s.name, role: 'STUDENT' }, 'STUDENT_REGISTERED', 'student_profiles', s.id);
    touch(d, s, 'System', 'Registration completed');
  });
}

export function recordOrder(studentId: string, orderId: string, amountPaise: number) {
  mutate((d) => {
    if (d.payments.some((p) => p.orderId === orderId)) return;
    d.payments.unshift({ id: uid('pay'), orderId, studentId, purpose: 'ASSESSMENT', amountPaise, status: 'CREATED', createdAt: nowIso(), simulated: true });
    track(d, 'InitiateCheckout', studentId);
  });
}

export function recordPaymentOutcome(studentId: string, orderId: string, status: 'FAILED' | 'PENDING', gatewayPaymentId?: string) {
  mutate((d) => {
    const p = d.payments.find((x) => x.orderId === orderId); const s = find(d, studentId);
    if (!p || !s || p.status === 'CAPTURED') return;
    p.status = status; p.gatewayPaymentId = gatewayPaymentId;
    if (s.paymentStatus !== 'SUCCESS') s.paymentStatus = status === 'FAILED' ? 'FAILED' : 'PENDING';
    audit(d, SYSTEM, `PAYMENT_${status}`, 'payments', p.id, orderId);
    touch(d, s, 'System', `Payment ${status.toLowerCase()}`);
  });
}

/** Called only with the response of the server verification endpoint. Idempotent on the gateway payment id. */
export function applyVerifiedPayment(studentId: string, v: { payment: { id: string; orderId: string; amountPaise: number; method: string; capturedAt: string }; access: { token: string; start: string; expiry: string } }) {
  mutate((d) => {
    const s = find(d, studentId); if (!s) return;
    if (d.payments.some((p) => p.gatewayPaymentId === v.payment.id && p.status === 'CAPTURED')) return;   // duplicate callback/webhook
    let p = d.payments.find((x) => x.orderId === v.payment.orderId);
    if (!p) { p = { id: uid('pay'), orderId: v.payment.orderId, studentId, purpose: 'ASSESSMENT', amountPaise: v.payment.amountPaise, status: 'CREATED', createdAt: v.payment.capturedAt, simulated: true }; d.payments.unshift(p); }
    Object.assign(p, { status: 'CAPTURED', gatewayPaymentId: v.payment.id, method: v.payment.method, capturedAt: v.payment.capturedAt, amountPaise: v.payment.amountPaise });
    s.paymentStatus = 'SUCCESS'; s.assessmentStatus = 'AVAILABLE';
    s.access = { token: v.access.token, start: v.access.start, expiry: v.access.expiry, extensions: [] };
    // Immediate transactional confirmation, 24x7; reminders are scheduled relative to the capture time.
    fire(d, 'PAYMENT_SUCCESS', s, Date.now(), {}, { baseTime: Date.parse(v.payment.capturedAt) });
    track(d, 'Purchase', s.id);
    audit(d, SYSTEM, 'PAYMENT_VERIFIED', 'payments', p.id, `Access granted until ${fmtDateTime(v.access.expiry)}`);
    touch(d, s, 'System', 'Payment verified by server');
  });
}

export function setAccessToken(studentId: string, grant: Pick<AccessGrant, 'token' | 'start' | 'expiry'>) {
  mutate((d) => { const s = find(d, studentId); if (s?.access) { s.access.token = grant.token; s.access.start = grant.start; s.access.expiry = grant.expiry; } });
}

// ---------------------------------------------------------------- assessment
export function beginAttempt(studentId: string, r: { attemptId: string; attemptToken: string; startedAt: string; deadline: string; questions: ExamQuestion[] }, deviceCheck: Attempt['deviceCheck']) {
  mutate((d) => {
    const s = find(d, studentId); if (!s || d.attempts.some((a) => a.id === r.attemptId)) return;
    d.attempts.unshift({ id: r.attemptId, studentId, token: r.attemptToken, questions: r.questions, answers: {}, marked: [], visited: [r.questions[0]?.qid].filter(Boolean) as string[], startedAt: r.startedAt, deadline: r.deadline, status: 'IN_PROGRESS', deviceCheck, sample: false });
    s.assessmentStatus = 'IN_PROGRESS'; s.attemptId = r.attemptId; s.retestAllowed = undefined;
    track(d, 'AssessmentStarted', s.id);
    audit(d, { name: s.name, role: 'STUDENT' }, 'ATTEMPT_STARTED', 'assessment_attempts', r.attemptId);
    touch(d, s, 'System', 'Assessment started');
  });
}

export function patchAttempt(attemptId: string, patch: Partial<Pick<Attempt, 'answers' | 'marked' | 'visited' | 'lastSavedAt'>>) {
  mutate((d) => { const a = d.attempts.find((x) => x.id === attemptId); if (a && a.status === 'IN_PROGRESS') Object.assign(a, patch); });
}

export function logProctoringEvent(e: Omit<ProctoringEvent, 'id' | 'severity'> & { severity?: Severity }) {
  let total = 0;
  mutate((d) => {
    const severity = e.severity ?? d.settings.proctoring.severity[e.type] ?? 'LOW';
    d.events.push({ ...e, id: uid('ev'), severity });
    total = d.events.filter((x) => x.attemptId === e.attemptId && x.severity !== 'INFO').length;
  });
  return total;
}

export function completeAttempt(studentId: string, result: AssessmentResult) {
  mutate((d) => {
    const s = find(d, studentId); const a = d.attempts.find((x) => x.id === result.attemptId);
    if (!s || !a || a.status === 'SUBMITTED') return;                      // duplicate submission guard
    a.status = 'SUBMITTED'; a.result = result; a.lastSavedAt = result.submittedAt;
    s.assessmentStatus = 'COMPLETED'; s.scorePct = result.scorePct;
    const events = d.events.filter((x) => x.attemptId === a.id);
    const weighty = events.filter((x) => x.severity === 'MEDIUM' || x.severity === 'HIGH' || x.severity === 'CRITICAL').length;
    const serious = events.some((x) => x.severity === 'HIGH' || x.severity === 'CRITICAL');
    // A flag never fails a candidate automatically; it only routes the attempt to a human reviewer.
    if (serious || weighty >= d.settings.proctoring.flagAfter) {
      s.securityStatus = 'UNDER_REVIEW';
      d.reviews.unshift({ id: uid('rev'), attemptId: a.id, studentId, status: 'PENDING', openedAt: nowIso() });
    } else s.securityStatus = 'CLEAR';
    fire(d, 'TEST_COMPLETED', s, Date.now());
    if (s.securityStatus === 'CLEAR') fire(d, 'REPORT_AVAILABLE', s, Date.now());
    track(d, 'AssessmentCompleted', s.id);
    audit(d, SYSTEM, 'ATTEMPT_SCORED', 'assessment_results', a.id, `Server-side score ${result.scorePct}%`);
    touch(d, s, 'System', 'Assessment submitted and scored');
  });
}

// ---------------------------------------------------------------- security review
export function decideReview(reviewId: string, decision: 'APPROVED' | 'REASSESSMENT' | 'INVALIDATED', notes: string, actor: Actor) {
  mutate((d) => {
    const r = d.reviews.find((x) => x.id === reviewId); if (!r) return;
    const s = find(d, r.studentId); if (!s) return;
    r.status = decision; r.decidedAt = nowIso(); r.decidedBy = actor.name; r.notes = notes;
    if (r.appeal?.status === 'OPEN') { r.appeal.status = 'RESOLVED'; r.appeal.resolution = notes; }
    if (decision === 'APPROVED') { s.securityStatus = 'REVIEW_COMPLETED'; fire(d, 'REPORT_AVAILABLE', s, Date.now()); }
    if (decision === 'INVALIDATED') { s.securityStatus = 'INVALIDATED'; const a = d.attempts.find((x) => x.id === r.attemptId); if (a) a.status = 'INVALIDATED'; }
    if (decision === 'REASSESSMENT') { s.securityStatus = 'REVIEW_COMPLETED'; }
    audit(d, actor, `SECURITY_REVIEW_${decision}`, 'security_reviews', r.id, notes);
    touch(d, s, actor.name, `Security review: ${decision.toLowerCase()}`);
  });
}

export function submitAppeal(studentId: string, text: string) {
  mutate((d) => {
    const r = d.reviews.find((x) => x.studentId === studentId && (x.status === 'PENDING' || x.status === 'INVALIDATED'));
    const s = find(d, studentId); if (!s) return;
    if (r) r.appeal = { at: nowIso(), text, status: 'OPEN' };
    else d.reviews.unshift({ id: uid('rev'), attemptId: s.attemptId ?? '', studentId, status: 'PENDING', openedAt: nowIso(), appeal: { at: nowIso(), text, status: 'OPEN' } });
    audit(d, { name: s.name, role: 'STUDENT' }, 'APPEAL_SUBMITTED', 'security_reviews', r?.id);
  });
}

/** Extension or reassessment; `grant` comes from the server (/api/assessment-access/extend). */
export function applyAccessGrant(studentId: string, grant: { token: string; start: string; expiry: string; kind: 'EXTENSION' | 'REASSESSMENT'; hours: number; reason: string }, actor: Actor) {
  mutate((d) => {
    const s = find(d, studentId); if (!s) return;
    const extensions = [...(s.access?.extensions ?? []), { at: nowIso(), by: actor.name, hours: grant.hours, reason: `${grant.kind === 'REASSESSMENT' ? 'Reassessment' : 'Extension'}: ${grant.reason}` }];
    s.access = { token: grant.token, start: grant.start, expiry: grant.expiry, extensions };
    if (grant.kind === 'REASSESSMENT') {
      s.retestAllowed = { at: nowIso(), by: actor.name, reason: grant.reason };
      s.scorePct = undefined; s.securityStatus = 'NA'; s.attemptId = undefined;
    }
    s.assessmentStatus = 'AVAILABLE';
    audit(d, actor, grant.kind === 'REASSESSMENT' ? 'REASSESSMENT_GRANTED' : 'ACCESS_EXTENDED', 'assessment_access', s.id, `${grant.hours}h: ${grant.reason}`);
    touch(d, s, actor.name, grant.kind === 'REASSESSMENT' ? 'Reassessment granted' : 'Access extended');
  });
}

// ---------------------------------------------------------------- CRM, counselling, tags
export function moveStage(studentId: string, stage: string, actor: Actor): { ok: boolean; reason?: string } {
  const s0 = find(getDB(), studentId); if (!s0) return { ok: false, reason: 'Candidate not found' };
  const g = stageGuard(s0, stage);
  if (!g.ok) return { ok: false, reason: g.reason };
  mutate((d) => { const s = find(d, studentId)!; const from = s.crmStage; s.crmStage = stage; audit(d, actor, 'CRM_STAGE_CHANGED', 'crm_leads', s.id, `${from} → ${stage}`); touch(d, s, actor.name, `CRM stage moved to ${stage}`); });
  return { ok: true };
}

export function updateStudent(studentId: string, patch: Partial<Pick<Student, 'counsellorId' | 'priority' | 'name' | 'phone' | 'city' | 'state' | 'careerGoals' | 'expectedCtc' | 'currentCtc' | 'designation' | 'company' | 'college' | 'qualification' | 'domains' | 'consents'>>, actor: Actor, action = 'STUDENT_UPDATED') {
  mutate((d) => { const s = find(d, studentId); if (!s) return; Object.assign(s, patch); audit(d, actor, action, 'student_profiles', s.id, Object.keys(patch).join(', ')); touch(d, s, actor.name, 'Profile updated'); });
}

export function addNote(studentId: string, kind: Note['kind'], text: string, actor: Actor) {
  mutate((d) => { const s = find(d, studentId); if (!s) return; s.notes.unshift({ id: uid('n'), at: nowIso(), by: actor.name, kind, text }); s.lastActivityAt = nowIso(); });
}

export function setTags(studentIds: string[], tag: string, add: boolean, actor: Actor, reason = 'Manual update') {
  mutate((d) => {
    for (const id of studentIds) {
      const s = find(d, id); if (!s) continue;
      const has = s.tags.includes(tag);
      if (add && !has) { s.tags.push(tag); d.tagHistory.push({ id: uid('th'), studentId: id, tag, action: 'ADDED', by: actor.name, at: nowIso(), reason }); }
      if (!add && has) { s.tags = s.tags.filter((t) => t !== tag); d.tagHistory.push({ id: uid('th'), studentId: id, tag, action: 'REMOVED', by: actor.name, at: nowIso(), reason }); }
      refreshStudent(d, id, actor.name, reason);      // derived lifecycle tags are re-asserted, so they cannot be overridden manually
    }
    audit(d, actor, add ? 'TAG_ADDED' : 'TAG_REMOVED', 'student_tags', undefined, `${tag} × ${studentIds.length}`);
  });
}

export function bookCounselling(studentId: string, at: string, mode: Booking['mode'], actor: Actor, counsellorId?: string) {
  mutate((d) => {
    const s = find(d, studentId); if (!s) return;
    const cId = counsellorId ?? s.counsellorId ?? d.counsellors.filter((c) => c.active).sort((a, b) => d.students.filter((x) => x.counsellorId === a.id).length - d.students.filter((x) => x.counsellorId === b.id).length)[0].id;
    s.counsellorId = cId;
    d.bookings.filter((b) => b.studentId === studentId && b.status === 'BOOKED').forEach((b) => (b.status = 'CANCELLED'));
    d.bookings.unshift({ id: uid('bk'), studentId, counsellorId: cId, at, mode, status: 'BOOKED' });
    const vars = { session_datetime: fmtDateTime(at), counsellor_name: d.counsellors.find((c) => c.id === cId)?.name ?? 'your counsellor' };
    fire(d, 'COUNSELLING_BOOKED', s, Date.now(), vars);
    fire(d, 'COUNSELLING_REMINDER', s, Date.now(), vars, { baseTime: Date.parse(at) - 60 * 60_000 });
    track(d, 'CounsellingBooked', s.id);
    audit(d, actor, 'COUNSELLING_BOOKED', 'counselling_bookings', s.id, vars.session_datetime);
    touch(d, s, actor.name, 'Counselling booked');
  });
}

export function updateBooking(bookingId: string, status: Booking['status'], outcome: string | undefined, actor: Actor) {
  mutate((d) => { const b = d.bookings.find((x) => x.id === bookingId); if (!b) return; b.status = status; b.outcome = outcome; const s = find(d, b.studentId); audit(d, actor, `COUNSELLING_${status}`, 'counselling_bookings', b.id, outcome); if (s) touch(d, s, actor.name, `Counselling ${status.toLowerCase()}`); });
}

export function enrollStudent(studentId: string, actor: Actor) {
  mutate((d) => {
    const s = find(d, studentId); if (!s || d.enrollments.some((e) => e.studentId === studentId && e.status !== 'WITHDRAWN')) return;
    d.enrollments.unshift({ id: uid('enr'), studentId, program: '90-Day Finance Career Accelerator', status: 'ENROLLED', feePaise: d.settings.payment.trainingFeePaise ?? 0, paidPaise: 0, startedAt: nowIso(), progressPct: 0, lmsSynced: false });
    fire(d, 'TRAINING_ENROLLED', s, Date.now()); track(d, 'TrainingEnrolled', s.id);
    audit(d, actor, 'TRAINING_ENROLLED', 'program_enrollments', s.id);
    touch(d, s, actor.name, 'Training enrollment');
  });
}

export function upsertApplication(app: Omit<Application, 'id' | 'updatedAt'> & { id?: string }, actor: Actor) {
  mutate((d) => {
    const s = find(d, app.studentId); if (!s) return;
    const existing = app.id ? d.applications.find((a) => a.id === app.id) : d.applications.find((a) => a.jobId === app.jobId && a.studentId === app.studentId);
    const before = existing?.stage;
    if (existing) Object.assign(existing, app, { updatedAt: nowIso() }); else d.applications.unshift({ ...app, id: uid('app'), updatedAt: nowIso() });
    const job = d.jobs.find((j) => j.id === app.jobId); const co = d.companies.find((c) => c.id === job?.companyId);
    if ((app.stage === 'TECHNICAL' || app.stage === 'HR') && before !== app.stage) fire(d, 'INTERVIEW_SCHEDULED', s, Date.now(), { company_name: co?.name ?? 'the employer', session_datetime: 'the time shared by the placement team' });
    if (app.stage === 'JOINED' && before !== 'JOINED') track(d, 'PlacementCompleted', s.id);
    audit(d, actor, 'APPLICATION_UPDATED', 'job_applications', existing?.id, `${job?.title ?? app.jobId}: ${app.stage}`);
    touch(d, s, actor.name, `Placement: ${app.stage}`);
  });
}

// ---------------------------------------------------------------- questions
export function loadQuestionBank(questions: Question[]) {
  mutate((d) => { if (d.questionsLoaded) return; const have = new Set(d.questions.map((q) => q.id)); d.questions = [...d.questions, ...questions.filter((q) => !have.has(q.id))]; d.questionsLoaded = true; });
}

export function saveQuestion(q: Question, actor: Actor, change: string) {
  mutate((d) => {
    const i = d.questions.findIndex((x) => x.id === q.id);
    if (i >= 0) {
      // Versioned edit: completed attempts keep referring to (id, previous version) and are never altered.
      const prev = d.questions[i]; const version = prev.version + 1;
      d.questions[i] = { ...q, version, updatedAt: nowIso(), history: [...(prev.history ?? []), { version, at: nowIso(), by: actor.name, change }] };
    } else d.questions.unshift({ ...q, createdAt: nowIso(), updatedAt: nowIso(), history: [{ version: q.version, at: nowIso(), by: actor.name, change }] });
    audit(d, actor, i >= 0 ? 'QUESTION_UPDATED' : 'QUESTION_CREATED', 'questions', q.id, change);
  });
}

export function patchQuestions(ids: string[], patch: Partial<Question>, actor: Actor, change: string) {
  mutate((d) => {
    for (const q of d.questions) if (ids.includes(q.id)) {
      // Unreviewed questions can never be published, whatever the caller asks for.
      const next = { ...q, ...patch };
      if (next.reviewStatus !== 'APPROVED') next.published = false;
      Object.assign(q, next, { updatedAt: nowIso(), history: [...(q.history ?? []), { version: q.version, at: nowIso(), by: actor.name, change }] });
    }
    audit(d, actor, 'QUESTIONS_BULK_UPDATED', 'questions', undefined, `${change} × ${ids.length}`);
  });
}

export function deleteQuestions(ids: string[], actor: Actor) {
  mutate((d) => { d.questions = d.questions.filter((q) => !ids.includes(q.id)); audit(d, actor, 'QUESTIONS_DELETED', 'questions', undefined, `${ids.length} question(s)`); });
}

// ---------------------------------------------------------------- notifications
export function retryNotification(id: string, actor: Actor) {
  mutate((d) => { const n = d.notifications.find((x) => x.id === id); if (!n || n.status !== 'FAILED') return; n.attempts += 1; n.status = 'DELIVERED'; n.sentAt = nowIso(); n.error = undefined; audit(d, actor, 'NOTIFICATION_RETRIED', 'notification_logs', id); });
}
