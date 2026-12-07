// Shared domain types. These mirror the production Prisma schema (see prisma/schema.prisma)
// closely enough that the mock data service can later be swapped for production APIs.

export type Role =
  | 'SUPER_ADMIN' | 'ADMIN' | 'CONTENT_MANAGER' | 'ASSESSMENT_MANAGER' | 'SECURITY_REVIEWER'
  | 'COUNSELLOR' | 'TRAINER' | 'PLACEMENT_MANAGER' | 'EMPLOYER' | 'STUDENT';

export interface Session { role: Role; userId: string; name: string; email: string; exp: number }

export type CandidateType = 'STUDENT' | 'FRESHER' | 'WORKING_PROFESSIONAL' | 'CAREER_SWITCHER';
export type PaymentStatus = 'PENDING' | 'SUCCESS' | 'FAILED' | 'REFUNDED';
export type AssessmentStatus = 'NOT_AVAILABLE' | 'AVAILABLE' | 'IN_PROGRESS' | 'COMPLETED' | 'EXPIRED';
export type SecurityStatus = 'NA' | 'CLEAR' | 'UNDER_REVIEW' | 'REVIEW_COMPLETED' | 'INVALIDATED';
export type LeadSource = 'META_ADS' | 'GOOGLE_ADS' | 'LINKEDIN_ADS' | 'ORGANIC' | 'REFERRAL';
export type Difficulty = 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
export type Severity = 'INFO' | 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface Attribution {
  utm_source?: string; utm_medium?: string; utm_campaign?: string; utm_content?: string; utm_term?: string;
  fbclid?: string; gclid?: string; gbraid?: string; wbraid?: string; msclkid?: string; ttclid?: string; li_fat_id?: string;
  landingPage?: string; referrer?: string; capturedAt?: string;
}

export interface AccessGrant {
  token: string;            // server-signed, expiring
  start: string;            // ISO UTC = verified payment capture time
  expiry: string;           // ISO UTC = start + validity
  extensions: { at: string; by: string; hours: number; reason: string }[];
}

export interface Note { id: string; at: string; by: string; kind: 'NOTE' | 'CALL' | 'WHATSAPP' | 'EMAIL'; text: string }

export interface Student {
  id: string;               // Candidate ID e.g. FSK-2612-48213
  name: string; email: string; phone: string; city: string; state: string;
  candidateType: CandidateType;
  qualification: string; college?: string; course?: string; graduationYear?: number;
  company?: string; designation?: string; experienceYears?: number;
  currentCtc?: number; expectedCtc?: number;        // LPA
  domains: string[]; careerGoals?: string; preferredIndustry?: string;
  knowledgeLevel?: string; previousTraining?: string;
  leadSource: LeadSource;
  firstTouch?: Attribution; lastTouch?: Attribution;
  paymentStatus: PaymentStatus;
  assessmentStatus: AssessmentStatus;
  securityStatus: SecurityStatus;
  access?: AccessGrant;
  attemptId?: string;
  scorePct?: number;
  crmStage: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  counsellorId?: string;
  tags: string[];
  notes: Note[];
  consents: { terms: boolean; proctoring: boolean; marketing: boolean; employerSharing: boolean; trainingDisclosure: boolean; at: string };
  retestAllowed?: { at: string; by: string; reason: string };
  createdAt: string; lastActivityAt: string;
  sample: boolean;
}

export interface Payment {
  id: string; orderId: string; studentId: string;
  purpose: 'ASSESSMENT' | 'TRAINING';
  amountPaise: number;
  status: 'CREATED' | 'CAPTURED' | 'FAILED' | 'PENDING' | 'REFUNDED';
  method?: string; gatewayPaymentId?: string;
  createdAt: string; capturedAt?: string; refundedAt?: string; refundReason?: string;
  /** Refund asked for by the candidate or support. Money moves only after an authorised approval. */
  refundRequest?: { at: string; by: string; reason: string; status: 'REQUESTED' | 'APPROVED' | 'REJECTED'; decidedAt?: string; decidedBy?: string; note?: string };
  simulated: boolean;
}

// ---- Questions ----
export type QuestionType =
  | 'SINGLE' | 'MULTIPLE' | 'TRUE_FALSE' | 'NUMERICAL' | 'CALCULATION'
  | 'CASE_STUDY' | 'EXCEL_DATA' | 'FIN_STATEMENT' | 'VALUATION' | 'SCENARIO';

export interface Question {
  id: string; version: number;
  text: string; type: QuestionType;
  options: string[];
  correct: number[];          // indexes into options
  explanation: string;
  subject: string; topic: string; subtopic?: string;
  difficulty: Difficulty; marks: number; estSeconds: number;
  audience: 'ALL' | 'FRESHER' | 'PROFESSIONAL';
  table?: { headers: string[]; rows: string[][] };
  source: 'SEED' | 'MANUAL' | 'AI' | 'IMPORT';
  sourceDoc?: string; sourcePage?: number; sheet?: string; cellRange?: string;
  aiStatus?: 'GENERATED' | 'VALIDATED' | 'VALIDATION_FAILED';
  reviewStatus: 'PENDING' | 'APPROVED' | 'REJECTED';
  published: boolean; archived?: boolean;
  createdAt: string; updatedAt: string;
  history?: { version: number; at: string; by: string; change: string }[];
}

/** What the candidate's browser receives. Never contains answers, explanations or scoring data. */
export interface ExamQuestion {
  qid: string; n: number; subject: string; text: string; type: QuestionType;
  options: string[]; marks: number; table?: { headers: string[]; rows: string[][] };
}

export interface QuestionOutcome {
  n: number; qid: string; version: number; subject: string; topic: string; difficulty: Difficulty;
  outcome: 'CORRECT' | 'INCORRECT' | 'UNANSWERED'; marks: number; awarded: number;
}

export interface BucketScore { key: string; total: number; correct: number; incorrect: number; unanswered: number; pct: number }

export interface AssessmentResult {
  attemptId: string; candidateId: string;
  startedAt: string; submittedAt: string; timeTakenSec: number;
  totalQuestions: number; correct: number; incorrect: number; unanswered: number;
  totalMarks: number; marksAwarded: number; scorePct: number;
  bySubject: BucketScore[]; byDifficulty: BucketScore[];
  outcomes: QuestionOutcome[];
  category: { key: string; label: string };
  autoSubmitted: boolean; late: boolean;
  resultToken: string;
}

export interface Attempt {
  id: string; studentId: string;
  token: string;                // server-signed attempt snapshot
  questions: ExamQuestion[];
  answers: Record<string, number[]>;   // qid -> selected option indexes
  marked: string[]; visited: string[];
  startedAt: string; deadline: string;
  status: 'IN_PROGRESS' | 'SUBMITTED' | 'INVALIDATED';
  lastSavedAt?: string;
  deviceCheck?: Record<string, 'pass' | 'warn' | 'fail' | 'skipped'>;
  result?: AssessmentResult;
  sample: boolean;
}

// ---- Proctoring ----
export interface ProctoringEvent {
  id: string; attemptId: string; studentId: string; at: string;
  type: string; severity: Severity; detail?: string;
  source: 'BROWSER' | 'AI_SAMPLE' | 'SYSTEM';
}

export interface SecurityReview {
  id: string; attemptId: string; studentId: string;
  status: 'PENDING' | 'APPROVED' | 'REASSESSMENT' | 'INVALIDATED';
  openedAt: string; decidedAt?: string; decidedBy?: string; notes?: string;
  appeal?: { at: string; text: string; status: 'OPEN' | 'RESOLVED'; resolution?: string };
  /** Set when a reviewer asks for a second reviewer before deciding. The report stays on hold. */
  escalation?: { at: string; by: string; note: string };
}

// ---- Notifications & automation ----
export interface NotificationLog {
  id: string; studentId: string; channel: 'WHATSAPP' | 'EMAIL';
  template: string; to: string; subject?: string; body: string; button?: { label: string; url: string };
  status: 'QUEUED' | 'SENT' | 'DELIVERED' | 'READ' | 'FAILED' | 'CANCELLED';
  queuedAt: string; scheduledFor?: string; sentAt?: string; attempts: number; error?: string;
  category: 'TRANSACTIONAL' | 'REMINDER' | 'MARKETING';
  simulated: boolean;
}

export interface NotificationTemplate {
  key: string; name: string; channel: 'WHATSAPP' | 'EMAIL'; category: 'TRANSACTIONAL' | 'REMINDER' | 'MARKETING';
  subject?: string; body: string; buttonLabel?: string; approved: boolean; updatedAt: string;
}

export interface AutomationRule {
  id: string; name: string; trigger: string; delayMinutes: number;
  channels: ('WHATSAPP' | 'EMAIL')[]; templateKey: string;
  cancelWhen: string; enabled: boolean; quietHours: boolean;
  conditions?: string; recipient?: 'CANDIDATE' | 'COUNSELLOR' | 'ADMIN'; retry?: { attempts: number; backoffMinutes: number };
}

export interface Tag { key: string; label: string; group: string; color: string; system: boolean; exclusiveGroup?: boolean }
export interface TagChange { id: string; studentId: string; tag: string; action: 'ADDED' | 'REMOVED'; by: string; at: string; reason: string }

// ---- CRM, training, placements ----
export interface Counsellor { id: string; name: string; email: string; active: boolean }
export interface Booking {
  id: string; studentId: string; counsellorId: string; at: string; mode: 'VIDEO' | 'PHONE';
  status: 'BOOKED' | 'COMPLETED' | 'NO_SHOW' | 'CANCELLED'; outcome?: string; notes?: string;
}
export interface FollowUp { id: string; studentId: string; counsellorId: string; dueAt: string; note: string; done: boolean }
export interface Enrollment {
  id: string; studentId: string; program: string; status: 'ENROLLED' | 'IN_PROGRESS' | 'COMPLETED' | 'WITHDRAWN';
  feePaise: number; paidPaise: number; startedAt: string; progressPct: number; lmsSynced: boolean;
}
export interface Company {
  id: string; name: string; industry: string; website: string; hrName: string; email: string; phone: string;
  status: 'PROSPECT' | 'IN_DISCUSSION' | 'ACTIVE' | 'INACTIVE'; sample: boolean;
}
export interface Job {
  id: string; companyId: string; title: string; description: string; skills: string[];
  minExperience: number; location: string; salaryMin: number; salaryMax: number; deadline: string;
  status: 'OPEN' | 'ON_HOLD' | 'CLOSED';
}
export interface Application {
  id: string; jobId: string; studentId: string;
  stage: 'APPLIED' | 'SHORTLISTED' | 'TECHNICAL' | 'HR' | 'OFFER' | 'JOINED' | 'REJECTED';
  feedback?: string; finalCtc?: number; updatedAt: string; consentToShare: boolean;
}
export interface Project { id: string; studentId: string; title: string; type: string; status: 'ASSIGNED' | 'SUBMITTED' | 'REVIEWED'; dueAt: string; score?: number }

export interface UploadedDocument {
  id: string; name: string; sizeBytes: number; format: string; uploadedAt: string; uploadedBy: string;
  status: 'UPLOADED' | 'EXTRACTED' | 'GENERATED' | 'FAILED';
  preview?: string; tables?: number; pages?: number; generated: number; warnings?: string[];
}

export interface AuditLog { id: string; at: string; actor: string; role: string; action: string; entity: string; entityId?: string; detail?: string }

export interface StaffUser {
  id: string; name: string; email: string; role: Role; active: boolean; mfa: boolean; lastLogin?: string;
  roleId?: string;            // custom role (RoleDef.id); built-in role applies when absent
  teamId?: string; invited?: boolean; restrictToAssigned?: boolean;
  sessions?: { id: string; device: string; location: string; at: string }[];
  assignedStudentIds?: string[];
}
export const PERM_MODULES = ['candidates', 'assessments', 'questions', 'payments', 'refunds', 'security_evidence', 'crm', 'reports', 'settings', 'integrations', 'employees'] as const;
export type PermModule = (typeof PERM_MODULES)[number];
export const PERM_ACTIONS = ['view', 'create', 'edit', 'approve', 'delete', 'export', 'assign', 'configure'] as const;
export type PermAction = (typeof PERM_ACTIONS)[number];
export type PermMatrix = Partial<Record<PermModule, PermAction[]>>;
export interface RoleDef { id: string; name: string; description: string; builtIn: boolean; base: Role; permissions: PermMatrix }
export interface Team { id: string; name: string; purpose: string; leadId?: string; memberIds: string[] }
export interface Product { id: string; kind: 'ASSESSMENT' | 'TRAINING' | 'PATHWAY'; name: string; description: string; pricePaise: number | null; status: 'DRAFT' | 'ACTIVE' | 'ARCHIVED'; meta?: string }
export interface AccessLog { id: string; at: string; actor: string; role: string; event: 'LOGIN' | 'LOGOUT' | 'FAILED_LOGIN' | 'SESSION_REVOKED' | 'PERMISSION_DENIED'; detail: string }

export interface Campaign { id: string; name: string; source: LeadSource; spendPaise: number; budgetPaise: number; leads: number; targetCplPaise: number }

export interface Blueprint {
  id: string; name: string; audience: 'FRESHER' | 'PROFESSIONAL';
  subjects: { subject: string; count: number }[];
  difficulty: { BEGINNER: number; INTERMEDIATE: number; ADVANCED: number };   // percentages
}

export interface Settings {
  assessment: {
    name: string; totalQuestions: number; totalMarks: number; durationMinutes: number; marksPerQuestion: number;
    negativeMarking: number; maxAttempts: number; accessHours: number; calculatorAllowed: boolean;
    discloseAnswers: boolean;
    description: string; status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED'; randomise: boolean; resultPublishing: 'IMMEDIATE' | 'AFTER_REVIEW'; eligibility: string; publishedAt?: string;
    categories: { key: string; label: string; min: number; description: string }[];
  };
  payment: { assessmentFeePaise: number; trainingFeePaise: number | null; currency: 'INR'; refundWindowHours: number };
  proctoring: {
    warnAfter: number; flagAfter: number; requireWebcam: boolean; requireMic: boolean; requireFullscreen: boolean;
    retentionDays: number; inactivitySeconds: number;
    severity: Record<string, Severity>;
  };
  privacy: { evidenceRetentionDays: number; reportRetentionDays: number; supportEmail: string };
  integrations: Record<string, { label: string; status: 'MOCK' | 'NOT_CONFIGURED' | 'CONNECTED'; note: string }>;
  branding: { logoUrl: string; supportPhone: string };
  org: { name: string; legalName: string; timezone: string; supportEmail: string };
  featureFlags: Record<string, { label: string; on: boolean; note: string }>;
  security: { mfaRequiredForStaff: boolean; sessionHours: number; maxFailedLogins: number; ipAllowlist: string };
}

export interface DemoDB {
  version: number; seededAt: string;
  students: Student[]; payments: Payment[]; attempts: Attempt[];
  questions: Question[]; questionsLoaded: boolean;
  documents: UploadedDocument[];
  events: ProctoringEvent[]; reviews: SecurityReview[];
  notifications: NotificationLog[]; templates: NotificationTemplate[]; rules: AutomationRule[];
  tags: Tag[]; tagHistory: TagChange[];
  counsellors: Counsellor[]; bookings: Booking[]; followUps: FollowUp[];
  enrollments: Enrollment[]; projects: Project[];
  companies: Company[]; jobs: Job[]; applications: Application[];
  audit: AuditLog[]; staff: StaffUser[]; campaigns: Campaign[]; blueprints: Blueprint[];
  crmStages: string[];
  roles: RoleDef[]; teams: Team[]; products: Product[]; accessLogs: AccessLog[];
  settings: Settings;
  trackingEvents: { id: string; name: string; at: string; studentId?: string; source: 'BROWSER' | 'SERVER'; dedupeKey: string }[];
}
