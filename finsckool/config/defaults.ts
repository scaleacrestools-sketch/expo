import type { AutomationRule, Blueprint, NotificationTemplate, Settings, Tag } from '@/types';
import { BLUEPRINT_SUBJECTS, CRM_STAGES, SUPPORT_EMAIL } from './app';

export const DEFAULT_BLUEPRINTS: Blueprint[] = [
  { id: 'bp_fresher', name: 'Freshers and Students', audience: 'FRESHER', subjects: BLUEPRINT_SUBJECTS, difficulty: { BEGINNER: 20, INTERMEDIATE: 50, ADVANCED: 30 } },
  { id: 'bp_professional', name: 'Working Professionals', audience: 'PROFESSIONAL', subjects: BLUEPRINT_SUBJECTS, difficulty: { BEGINNER: 20, INTERMEDIATE: 50, ADVANCED: 30 } },
];

export const DEFAULT_SEVERITY: Settings['proctoring']['severity'] = {
  TAB_SWITCH: 'MEDIUM', FOCUS_LOSS: 'LOW', FULLSCREEN_EXIT: 'MEDIUM', COPY_ATTEMPT: 'LOW', PASTE_ATTEMPT: 'LOW',
  CONTEXT_MENU: 'INFO', PAGE_REFRESH: 'LOW', DUPLICATE_SESSION: 'HIGH', NETWORK_OFFLINE: 'INFO', NETWORK_RESTORED: 'INFO',
  INACTIVITY: 'LOW', WEBCAM_DISCONNECTED: 'HIGH', MIC_DISCONNECTED: 'MEDIUM', FACE_NOT_VISIBLE: 'MEDIUM',
  MULTIPLE_FACES: 'HIGH', PHONE_SUSPECTED: 'HIGH', BACKGROUND_VOICES: 'LOW', SUSPICIOUS_TIMING: 'MEDIUM',
};

export const DEFAULT_SETTINGS: Settings = {
  assessment: {
    name: 'Finance Career Assessment', totalQuestions: 50, totalMarks: 100, durationMinutes: 45, marksPerQuestion: 2,
    negativeMarking: 0, maxAttempts: 1, accessHours: 24, calculatorAllowed: true, discloseAnswers: false,
    categories: [
      { key: 'ADVANCED', label: 'Eligible for Further Technical and Placement Screening', min: 80, description: 'Strong technical base. Proceed to practical assignment and technical interview.' },
      { key: 'INTERMEDIATE', label: 'Targeted Upskilling Recommended', min: 60, description: 'Sound fundamentals with specific gaps that focused training can close.' },
      { key: 'FOUNDATION', label: 'Foundation Development Recommended', min: 0, description: 'Core concepts need strengthening before role-specific preparation.' },
    ],
  },
  payment: { assessmentFeePaise: 5900, trainingFeePaise: null, currency: 'INR', refundWindowHours: 24 },
  proctoring: {
    warnAfter: 1, flagAfter: 3, requireWebcam: true, requireMic: true, requireFullscreen: true,
    retentionDays: 90, inactivitySeconds: 180, severity: DEFAULT_SEVERITY,
  },
  privacy: { evidenceRetentionDays: 90, reportRetentionDays: 730, supportEmail: SUPPORT_EMAIL },
  integrations: {
    razorpay: { label: 'Razorpay Payment Gateway', status: 'MOCK', note: 'Simulated checkout. Signature verification follows the Razorpay scheme; live keys and an end-to-end test with real payments are still needed.' },
    whatsapp: { label: 'WhatsApp (Meta Cloud API / AiSensy)', status: 'MOCK', note: 'Messages are written to the notification outbox only. Needs approved utility templates and credentials.' },
    email: { label: 'Transactional Email', status: 'MOCK', note: 'Emails are written to the notification outbox only.' },
    ai: { label: 'AI Question Generation (FastAPI + LLM)', status: 'NOT_CONFIGURED', note: 'Deterministic sample generators are used. External AI is not connected.' },
    scaletrack: { label: 'ScaleTrack CRM', status: 'NOT_CONFIGURED', note: 'Adapter interface prepared; needs API credentials.' },
    learnyst: { label: 'Learnyst LMS', status: 'NOT_CONFIGURED', note: 'Enrollment sync adapter prepared; needs API key.' },
    seb: { label: 'Safe Exam Browser', status: 'NOT_CONFIGURED', note: 'Requires native SEB installation and Config Key verification on the production server.' },
    meta: { label: 'Meta Pixel and Conversions API', status: 'NOT_CONFIGURED', note: 'Event names and dedupe keys implemented; needs Pixel ID and CAPI token.' },
    ga4: { label: 'Google Analytics 4 and Google Ads', status: 'NOT_CONFIGURED', note: 'Needs measurement ID and conversion labels.' },
    linkedin: { label: 'LinkedIn Insight Tag', status: 'NOT_CONFIGURED', note: 'Needs partner ID.' },
    storage: { label: 'Private Object Storage (S3 compatible)', status: 'NOT_CONFIGURED', note: 'Uploads are processed in memory in the preview and not retained.' },
  },
  cms: {
    heroEyebrow: 'FINANCE CAREER ASSESSMENT',
    heroTitle: 'Your Finance Skills Could Be Worth More.',
    heroBody: 'Already familiar with Financial Modeling, Equity Research or Investment Banking? Discover your industry readiness, identify your technical skill gaps and explore your next finance career opportunity.',
    ctaPrimary: 'Take Career Assessment @ ₹59', ctaSecondary: 'Explore Assessment Process', logoUrl: '',
    faqs: [
      { q: 'What is the Finsckool Finance Career Assessment?', a: 'A 45-minute, 50-question online assessment covering accounting, financial modeling, equity research, investment banking, valuation and practical finance. It produces a personalised skill-gap and career readiness report.' },
      { q: 'When can I take the assessment after paying?', a: 'Immediately. Your access opens the moment your payment is verified and stays open for 24 hours. You can start at any time in that window, day or night, and you always get the full 45 minutes once you begin.' },
      { q: 'What do I need to take it?', a: 'A laptop or desktop with a working webcam, microphone and stable internet connection. The secure assessment cannot be taken on a mobile phone.' },
      { q: 'Is the assessment proctored?', a: 'Yes. With your consent, the session records security events such as tab switching and leaving full screen, and uses your webcam and microphone during the test. Flags are reviewed by a person before any decision is made.' },
      { q: 'Will I be asked to buy a course?', a: 'Based on your actual results, you may be recommended an optional paid upskilling programme. You are under no obligation to enrol, and scores are never altered to sell training.' },
      { q: 'Does a high score guarantee a job?', a: 'No. A strong score makes you eligible for further technical and placement screening. Finsckool provides placement assistance; it does not guarantee employment or a specific salary.' },
      { q: 'Can I retake the assessment?', a: 'The fee covers a single attempt. If a verified technical failure interrupts your test, contact support and the team can grant a reassessment.' },
      { q: 'What is the refund policy?', a: 'The assessment fee is refundable if you have not started the assessment and request a refund within the stated window, or if a technical failure on our side prevents you from completing it.' },
    ],
    mentors: [], outcomes: [],
  },
};

const T = (key: string, label: string, group: string, color: string, exclusiveGroup = false): Tag => ({ key, label, group, color, system: true, exclusiveGroup });
export const DEFAULT_TAGS: Tag[] = [
  ...['META_ADS', 'GOOGLE_ADS', 'LINKEDIN_ADS', 'ORGANIC', 'REFERRAL'].map((k) => T(k, k.replace(/_/g, ' '), 'Lead Source', 'slate', true)),
  ...['STUDENT', 'FRESHER', 'WORKING_PROFESSIONAL'].map((k) => T(k, k.replace(/_/g, ' '), 'Candidate Type', 'blue', true)),
  T('CAREER_SWITCHER', 'CAREER SWITCHER', 'Candidate Type', 'blue'),
  ...['INVESTMENT_BANKING', 'EQUITY_RESEARCH', 'FINANCIAL_MODELING', 'VALUATION', 'FINANCIAL_ANALYSIS', 'AI_IN_FINANCE'].map((k) => T(k, k.replace(/_/g, ' '), 'Domain', 'indigo')),
  T('PAYMENT_PENDING', 'PAYMENT PENDING', 'Payment', 'amber', true), T('PAYMENT_SUCCESS', 'PAYMENT SUCCESS', 'Payment', 'green', true),
  T('PAYMENT_FAILED', 'PAYMENT FAILED', 'Payment', 'red', true), T('REFUNDED', 'REFUNDED', 'Payment', 'slate', true),
  T('TEST_AVAILABLE', 'TEST AVAILABLE', 'Assessment', 'amber', true), T('TEST_STARTED', 'TEST STARTED', 'Assessment', 'blue', true),
  T('TEST_COMPLETED', 'TEST COMPLETED', 'Assessment', 'green', true), T('TEST_EXPIRED', 'TEST EXPIRED', 'Assessment', 'red', true),
  T('RETEST_ALLOWED', 'RETEST ALLOWED', 'Assessment', 'purple'),
  T('SECURITY_CLEAR', 'SECURITY CLEAR', 'Security', 'green', true), T('VIOLATION_DETECTED', 'VIOLATION DETECTED', 'Security', 'red'),
  T('UNDER_REVIEW', 'UNDER REVIEW', 'Security', 'amber', true), T('SECURITY_REVIEW_COMPLETED', 'SECURITY REVIEW COMPLETED', 'Security', 'slate', true),
  T('FOUNDATION', 'FOUNDATION', 'Skill', 'amber', true), T('INTERMEDIATE', 'INTERMEDIATE', 'Skill', 'blue', true), T('ADVANCED', 'ADVANCED', 'Skill', 'green', true),
  T('COUNSELLING_PENDING', 'COUNSELLING PENDING', 'Counselling', 'amber', true), T('COUNSELLING_BOOKED', 'COUNSELLING BOOKED', 'Counselling', 'blue', true),
  T('COUNSELLING_COMPLETED', 'COUNSELLING COMPLETED', 'Counselling', 'green', true),
  T('FOLLOW_UP_REQUIRED', 'FOLLOW UP REQUIRED', 'Counselling', 'purple'), T('NOT_INTERESTED', 'NOT INTERESTED', 'Counselling', 'slate'),
  T('TRAINING_RECOMMENDED', 'TRAINING RECOMMENDED', 'Enrollment', 'amber', true), T('TRAINING_ENROLLED', 'TRAINING ENROLLED', 'Enrollment', 'blue', true),
  T('TRAINING_IN_PROGRESS', 'TRAINING IN PROGRESS', 'Enrollment', 'indigo', true), T('TRAINING_COMPLETED', 'TRAINING COMPLETED', 'Enrollment', 'green', true),
  T('SCREENING_ELIGIBLE', 'SCREENING ELIGIBLE', 'Placement', 'green'), T('TECHNICAL_INTERVIEW_PENDING', 'TECHNICAL INTERVIEW PENDING', 'Placement', 'amber', true),
  T('PLACEMENT_READY', 'PLACEMENT READY', 'Placement', 'blue', true), T('INTERVIEW_SCHEDULED', 'INTERVIEW SCHEDULED', 'Placement', 'indigo', true),
  T('OFFER_RECEIVED', 'OFFER RECEIVED', 'Placement', 'purple', true), T('PLACED', 'PLACED', 'Placement', 'green', true),
];

const now = '2026-11-01T04:30:00.000Z';
const WA = (key: string, name: string, category: NotificationTemplate['category'], body: string, buttonLabel?: string): NotificationTemplate => ({ key: `wa_${key}`, name, channel: 'WHATSAPP', category, body, buttonLabel, approved: true, updatedAt: now });
const EM = (key: string, name: string, category: NotificationTemplate['category'], subject: string, body: string, buttonLabel?: string): NotificationTemplate => ({ key: `em_${key}`, name, channel: 'EMAIL', category, subject, body, buttonLabel, approved: true, updatedAt: now });

const REQ = 'Please use a laptop or desktop with a working webcam, microphone and stable internet connection.';
export const DEFAULT_TEMPLATES: NotificationTemplate[] = [
  WA('payment_success', 'Assessment Registration Confirmed', 'TRANSACTIONAL', `*Assessment Registration Confirmed*\n\nHi {{student_name}},\n\nYour payment of {{amount}} for the Finsckool Finance Career Assessment has been received successfully.\n\nCandidate ID: {{candidate_id}}\nAssessment Duration: {{test_duration}}\nAccess Valid Until: {{expiry_datetime}}\n\nYou can start your assessment anytime before your access expires.\n\n${REQ}\n\nClick the button below to start your assessment.\n\nTeam Finsckool`, 'Start My Assessment'),
  EM('payment_success', 'Assessment Registration Confirmed', 'TRANSACTIONAL', 'Your Finsckool assessment access is ready ({{candidate_id}})', `Hi {{student_name}},\n\nYour payment has been verified and your Finance Career Assessment is ready.\n\nPAYMENT DETAILS\nAmount paid: {{amount}}\nPayment reference: {{payment_id}}\nCandidate ID: {{candidate_id}}\n\nASSESSMENT DETAILS\nDuration: {{test_duration}}\nAccess valid until: {{expiry_datetime}}\n\nDEVICE REQUIREMENTS\n• Laptop or desktop (the secure assessment does not run on phones)\n• Working webcam and microphone\n• Stable internet connection\n• Latest Chrome or Edge\n\nINSTRUCTIONS\n• You can start any time before your access expires and you get the full duration once you begin.\n• Only one attempt is permitted. Do not refresh, switch tabs or leave full screen during the test.\n• Your answers are saved automatically.\n\nNeed help? Write to {{support_email}}.\n\nTeam Finsckool`, 'Start My Assessment'),
  WA('payment_pending', 'Complete Your Registration', 'REMINDER', `Hi {{student_name}}, your Finsckool assessment registration is saved but payment of {{amount}} is pending. Complete it to unlock your 24-hour assessment access.`, 'Complete Payment'),
  EM('payment_pending', 'Complete Your Registration', 'REMINDER', 'Complete your Finsckool assessment registration', `Hi {{student_name}},\n\nYour registration is saved. Complete the payment of {{amount}} to unlock your assessment.\n\nTeam Finsckool`, 'Complete Payment'),
  WA('reminder_6h', 'Assessment Reminder (6 hours)', 'REMINDER', `Hi {{student_name}}, your Finsckool assessment is waiting. Your access is valid until {{expiry_datetime}}. Set aside {{test_duration}} and begin when ready.`, 'Start My Assessment'),
  WA('reminder_12h', 'Assessment Reminder (12 hours)', 'REMINDER', `Hi {{student_name}}, half of your assessment access window has passed. Access closes at {{expiry_datetime}}.`, 'Start My Assessment'),
  WA('reminder_2h_expiry', 'Access Expiring Soon', 'REMINDER', `Hi {{student_name}}, your assessment access expires in about 2 hours ({{expiry_datetime}}). Start now to receive the full {{test_duration}}.`, 'Start My Assessment'),
  EM('reminder_2h_expiry', 'Access Expiring Soon', 'REMINDER', 'Your assessment access expires in 2 hours', `Hi {{student_name}},\n\nYour assessment access closes at {{expiry_datetime}}. If you start before then you still receive the full {{test_duration}}.\n\nTeam Finsckool`, 'Start My Assessment'),
  WA('access_expired', 'Assessment Access Expired', 'TRANSACTIONAL', `Hi {{student_name}}, your assessment access expired at {{expiry_datetime}} without an attempt. If a genuine issue prevented you from taking the test, reply here or write to {{support_email}}.`),
  EM('access_expired', 'Assessment Access Expired', 'TRANSACTIONAL', 'Your assessment access has expired', `Hi {{student_name}},\n\nYour access expired at {{expiry_datetime}}. If a genuine issue prevented you from taking the test, contact {{support_email}} and our team will review your case.\n\nTeam Finsckool`),
  WA('assessment_completed', 'Assessment Submitted', 'TRANSACTIONAL', `Hi {{student_name}}, your Finance Career Assessment has been submitted successfully. Your Career Readiness Report will be available in your dashboard once the routine review is complete.`, 'Open Dashboard'),
  EM('assessment_completed', 'Assessment Submitted', 'TRANSACTIONAL', 'Assessment submitted successfully', `Hi {{student_name}},\n\nThank you for completing the Finance Career Assessment. We will notify you as soon as your report is available.\n\nTeam Finsckool`, 'Open Dashboard'),
  WA('report_available', 'Career Readiness Report Available', 'TRANSACTIONAL', `Hi {{student_name}}, your Career Readiness Report is ready. View your subject-wise performance, skill gaps and recommended next steps.`, 'View My Report'),
  EM('report_available', 'Career Readiness Report Available', 'TRANSACTIONAL', 'Your Career Readiness Report is ready', `Hi {{student_name}},\n\nYour personalised Career Readiness Report is now available in your dashboard, including subject-wise performance, skill-gap analysis and recommended next steps.\n\nTeam Finsckool`, 'View My Report'),
  WA('counselling_booked', 'Counselling Session Confirmed', 'TRANSACTIONAL', `Hi {{student_name}}, your career counselling session is confirmed for {{session_datetime}} with {{counsellor_name}}.`),
  EM('counselling_booked', 'Counselling Session Confirmed', 'TRANSACTIONAL', 'Counselling session confirmed', `Hi {{student_name}},\n\nYour career counselling session is confirmed.\n\nWhen: {{session_datetime}}\nCounsellor: {{counsellor_name}}\n\nTeam Finsckool`),
  WA('counselling_reminder', 'Counselling Reminder', 'REMINDER', `Hi {{student_name}}, a reminder that your counselling session with {{counsellor_name}} is at {{session_datetime}}.`),
  WA('training_enrolled', 'Training Enrollment Confirmed', 'TRANSACTIONAL', `Hi {{student_name}}, your enrollment in the 90-Day Finance Career Accelerator is confirmed. Your learning access details will follow by email.`),
  EM('training_enrolled', 'Training Enrollment Confirmed', 'TRANSACTIONAL', 'Welcome to the 90-Day Finance Career Accelerator', `Hi {{student_name}},\n\nYour enrollment is confirmed. Your learning portal access will be activated shortly.\n\nTeam Finsckool`),
  WA('interview_scheduled', 'Placement Interview Scheduled', 'TRANSACTIONAL', `Hi {{student_name}}, an interview has been scheduled for you with {{company_name}} on {{session_datetime}}. Details are in your dashboard.`),
  EM('interview_scheduled', 'Placement Interview Scheduled', 'TRANSACTIONAL', 'Interview scheduled with {{company_name}}', `Hi {{student_name}},\n\nAn interview with {{company_name}} has been scheduled for {{session_datetime}}.\n\nTeam Finsckool`),
];

const R = (id: string, name: string, trigger: string, delayMinutes: number, templateKey: string, cancelWhen: string, channels: AutomationRule['channels'] = ['WHATSAPP', 'EMAIL'], quietHours = false): AutomationRule => ({ id, name, trigger, delayMinutes, templateKey, cancelWhen, channels, enabled: true, quietHours });
export const DEFAULT_RULES: AutomationRule[] = [
  R('r_pay_pending', 'Registration completed, payment pending', 'REGISTRATION_COMPLETED', 30, 'payment_pending', 'PAYMENT_SUCCESS', ['WHATSAPP', 'EMAIL'], true),
  R('r_pay_success', 'Payment successful: instant confirmation', 'PAYMENT_SUCCESS', 0, 'payment_success', 'NEVER'),
  R('r_6h', '6 hours after payment, test not started', 'PAYMENT_SUCCESS', 360, 'reminder_6h', 'TEST_STARTED', ['WHATSAPP'], true),
  R('r_12h', '12 hours after payment, test not started', 'PAYMENT_SUCCESS', 720, 'reminder_12h', 'TEST_STARTED', ['WHATSAPP'], true),
  R('r_2h_expiry', '2 hours before access expiry', 'PAYMENT_SUCCESS', 1320, 'reminder_2h_expiry', 'TEST_STARTED'),
  R('r_expired', 'Assessment access expired', 'ACCESS_EXPIRED', 0, 'access_expired', 'NEVER'),
  R('r_completed', 'Assessment completed', 'TEST_COMPLETED', 0, 'assessment_completed', 'NEVER'),
  R('r_report', 'Assessment report available', 'REPORT_AVAILABLE', 0, 'report_available', 'NEVER'),
  R('r_c_booked', 'Counselling appointment booked', 'COUNSELLING_BOOKED', 0, 'counselling_booked', 'NEVER'),
  R('r_c_reminder', 'Counselling reminder (1 hour before)', 'COUNSELLING_REMINDER', 0, 'counselling_reminder', 'COUNSELLING_CANCELLED', ['WHATSAPP']),
  R('r_enrolled', 'Training enrollment confirmed', 'TRAINING_ENROLLED', 0, 'training_enrolled', 'NEVER'),
  R('r_interview', 'Placement interview scheduled', 'INTERVIEW_SCHEDULED', 0, 'interview_scheduled', 'NEVER'),
];

export const DEFAULT_CRM_STAGES = CRM_STAGES;
