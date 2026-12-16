/**
 * Application schema — a faithful port of the live `/lp/placement-track/apply` bundle.
 * Question ids, labels, options, conditions and validation messages are unchanged because
 * the labels are the keys sent to /api/placement-application.
 * Only presentation hints (`hint`, `columns`) were added.
 */
export type Answers = Record<string, string | string[] | undefined>;

export type QuestionType = "text" | "email" | "tel" | "number" | "url" | "textarea" | "select" | "chips" | "multi" | "scale";

export interface Question {
  id: string;
  label: string;
  type: QuestionType;
  placeholder?: string;
  options?: string[];
  help?: string;
  optional?: boolean;
  minLength?: number;
  autoComplete?: string;
  inputMode?: "text" | "email" | "tel" | "numeric" | "url";
  showIf?: (a: Answers) => boolean;
}

export interface Section {
  id: string;
  title: string;
  sub: string;
  questions: Question[];
}

export const LOW_SCORE = "Below 680";

const status = (a: Answers) => (typeof a.status === "string" ? a.status : "");
const isWorking = (a: Answers) => status(a).startsWith("Working");
export const wantsEmi = (a: Answers) => typeof a.payMode === "string" && a.payMode.includes("EMI");

export const SECTIONS: Section[] = [
  {
    id: "about",
    title: "About you",
    sub: "So our admissions team can reach you.",
    questions: [
      { id: "fullName", label: "Full name (as on your ID)", type: "text", placeholder: "Your full name", autoComplete: "name" },
      { id: "email", label: "Email", type: "email", placeholder: "you@email.com", autoComplete: "email", inputMode: "email" },
      { id: "phone", label: "Mobile number (WhatsApp)", type: "tel", placeholder: "10-digit mobile", autoComplete: "tel-national", inputMode: "tel" },
      { id: "gender", label: "Gender", type: "chips", options: ["Male", "Female"] },
      { id: "city", label: "City and state you live in", type: "text", placeholder: "e.g. Noida, Uttar Pradesh", autoComplete: "address-level2" },
    ],
  },
  {
    id: "work",
    title: "Where you are today",
    sub: "Your answers here change the next questions.",
    questions: [
      {
        id: "status",
        label: "What best describes you?",
        type: "select",
        options: ["Studying", "Working full time", "Working part time / interning", "Neither studying nor working"],
      },
      {
        id: "studyYear",
        label: "Which year are you in?",
        type: "chips",
        options: ["1st / 2nd year", "Pre-final year", "Final year", "Postgraduate"],
        showIf: (a) => status(a) === "Studying",
      },
      { id: "company", label: "Current company and role", type: "text", placeholder: "e.g. Analyst at XYZ Ltd", autoComplete: "organization-title", showIf: isWorking },
      {
        id: "inFinance",
        label: "Is your current work in finance?",
        type: "chips",
        options: ["Yes, core finance", "Partly (accounts, ops, banking)", "No, another field"],
        showIf: isWorking,
      },
      {
        id: "situation",
        label: "What best describes your situation?",
        type: "chips",
        options: ["Recently graduated, job hunting", "Career break", "Preparing for exams (CA / CFA / govt)", "Exploring career options"],
        showIf: (a) => status(a).startsWith("Neither"),
      },
      { id: "experience", label: "Total work experience", type: "chips", options: ["None", "Under 1 year", "1–3 years", "3–5 years", "5+ years"] },
      {
        id: "income",
        label: "Current monthly income",
        type: "select",
        options: ["Not earning", "Under ₹25,000", "₹25,000–50,000", "₹50,000–1,00,000", "Above ₹1,00,000"],
      },
      { id: "expectedCtc", label: "Expected salary in your next job (per year)", type: "select", options: ["₹3–5 LPA", "₹5–8 LPA", "₹8–12 LPA", "₹12 LPA+"] },
    ],
  },
  {
    id: "education",
    title: "Education",
    sub: "Your academic background.",
    questions: [
      {
        id: "qualification",
        label: "Highest qualification",
        type: "select",
        options: [
          "Graduate (B.Com / BBA / BA / BSc / B.Tech)",
          "Final-year graduate",
          "MBA / PGDM",
          "Masters in India",
          "Masters abroad",
          "CA / CA Inter",
          "Other",
        ],
      },
      { id: "college", label: "College or university", type: "text", placeholder: "Name of your college" },
      { id: "gradYear", label: "Year of graduation", type: "number", placeholder: "e.g. 2024", inputMode: "numeric" },
      { id: "certs", label: "Professional certifications (pick all that apply)", type: "multi", options: ["CFA (any level)", "FRM", "CA / CMA", "NISM", "ACCA", "None"] },
    ],
  },
  {
    id: "skills",
    title: "Your finance skills",
    sub: "Be honest. This decides your custom plan.",
    questions: [
      {
        id: "learned",
        label: "What have you already learned?",
        type: "multi",
        options: ["Financial modelling", "Valuation (DCF, comps)", "Equity research", "Investment banking", "Accounting", "Advanced Excel", "Power BI / SQL"],
      },
      {
        id: "learnedWhere",
        label: "Where did you learn it?",
        type: "multi",
        options: ["Finsckool", "Another institute", "College / university", "On the job", "Self-taught (YouTube, books)"],
      },
      { id: "excel", label: "Rate your Excel and modelling skills", type: "scale", help: "1 = beginner, 5 = I build models from scratch" },
      { id: "builtModel", label: "Have you built a 3-statement model or a DCF on your own?", type: "chips", options: ["Yes, fully", "Partly", "No"] },
    ],
  },
  {
    id: "goals",
    title: "Your goals",
    sub: "What placement means for you.",
    questions: [
      {
        id: "targetRole",
        label: "Roles you are targeting",
        type: "multi",
        options: ["Investment banking analyst", "Equity research analyst", "Valuation analyst", "Financial analyst / FP&A", "Credit analyst", "Not sure yet"],
      },
      { id: "location", label: "Preferred job location", type: "chips", options: ["Delhi NCR", "Mumbai", "Bengaluru", "Pune / Hyderabad", "Anywhere in India"] },
      {
        id: "device",
        label: "Which device will you use for sessions and projects?",
        type: "chips",
        help: "The track needs a laptop or desktop with Excel.",
        options: ["My own laptop / desktop", "Shared or family computer", "Will arrange one before I start", "Only a smartphone for now"],
      },
      { id: "hours", label: "Hours per week you can give to the track", type: "chips", options: ["Under 6", "6–10", "10–15", "15+"] },
      {
        id: "why",
        label: "Why do you want to join the Placement Track?",
        type: "textarea",
        placeholder: "A few lines on your story and what you want next.",
        minLength: 40,
      },
      { id: "linkedin", label: "LinkedIn profile URL", type: "url", placeholder: "https://linkedin.com/in/…", optional: true, inputMode: "url" },
    ],
  },
  {
    id: "payment",
    title: "Fees and payment",
    sub: "If you are selected, how would you pay?",
    questions: [
      { id: "payMode", label: "How would you like to pay the program fee?", type: "select", options: ["One-time payment", "6-month EMI", "I need to discuss with the team"] },
      { id: "payer", label: "Who will pay the fee?", type: "chips", options: ["Myself", "Parents / family", "My employer", "Education loan"] },
      {
        id: "creditScore",
        label: "Your credit score (CIBIL) — of the person taking the EMI",
        type: "select",
        options: ["750 or above", "700–749", "680–699", LOW_SCORE, "I don't know"],
        showIf: wantsEmi,
        help: "EMI is available only with a credit score of 680 or above.",
      },
      { id: "panBank", label: "Does the EMI applicant have a PAN card and an active bank account?", type: "chips", options: ["Yes", "No"], showIf: wantsEmi },
      {
        id: "budget",
        label: "How much are you willing to spend on your career in a year?",
        type: "select",
        options: ["Nothing, only free resources", "Under ₹15,000", "₹15,000–30,000", "₹30,000–60,000", "₹60,000–1,00,000", "₹1,00,000+"],
      },
      { id: "decision", label: "Where are you in your decision?", type: "chips", options: ["Ready to enrol if selected", "Strongly considering", "Still evaluating", "Just exploring"] },
      { id: "discussed", label: "Have you discussed this with your family or employer?", type: "chips", options: ["Yes, they support it", "Still discussing", "Not yet", "I decide on my own"] },
    ],
  },
];

export const isVisible = (q: Question, a: Answers) => !q.showIf || q.showIf(a);

/** Identical rules and messages to the live validator. */
export function validate(q: Question, value: Answers[string]): string | null {
  if (q.optional && (!value || (Array.isArray(value) && value.length === 0) || value === "")) return null;
  if (Array.isArray(value)) return value.length ? null : "Pick at least one";
  const v = (value ?? "").trim();
  if (!v) return "Required";
  if (q.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return "That email doesn't look right";
  if (q.type === "tel" && !/^[6-9]\d{9}$/.test(v)) return "Enter a 10-digit mobile number";
  if (q.type === "number" && !/^(19|20)\d{2}$/.test(v)) return "Enter a year like 2024";
  if (q.type === "url" && !/^https?:\/\/\S+$/.test(v)) return "Paste the full link, starting with https://";
  if (q.minLength && v.length < q.minLength) return `Write at least ${q.minLength} characters`;
  return null;
}

export const visibleQuestions = (a: Answers) => SECTIONS.flatMap((s) => s.questions).filter((q) => isVisible(q, a));

/**
 * Progress counts only questions the applicant can actually see (fixes the live "29 of 34" ceiling).
 */
export function progress(a: Answers) {
  const required = visibleQuestions(a).filter((q) => !q.optional);
  const done = required.filter((q) => a[q.id] !== undefined && !validate(q, a[q.id])).length;
  return { done, total: required.length };
}

/** Answers payload keyed by question label — same shape the live webhook receives. */
export function answersByLabel(a: Answers) {
  const str = (id: string) => (typeof a[id] === "string" ? (a[id] as string).trim() : "");
  return Object.fromEntries(
    visibleQuestions(a).map((q) => [q.label, Array.isArray(a[q.id]) ? (a[q.id] as string[]).join(", ") : str(q.id)]),
  );
}
