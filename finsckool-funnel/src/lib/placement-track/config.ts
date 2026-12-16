/**
 * Placement Track constants. Values mirror the live bundle module that exports
 * PT_APPLY_PATH / PT_FEE / PT_FORM_TITLE / PT_NAME / PT_PATH / PT_PORTAL_PATH / PT_STEPS.
 * Do not change fee, names or paths without business sign-off.
 */
export const PT_NAME = "Finance Career Advancement & Placement Track";
export const PT_PATH = "/finance-career-advancement-and-placement-track";
export const PT_APPLY_PATH = "/lp/placement-track/apply";
export const PT_PORTAL_PATH = "/lp/placement-track/dashboard";
export const PT_FEE = 55000;
export const PT_FORM_TITLE = "Apply - Career Advancement & Placement Track";
export const PT_SIGNUP_FORM_TITLE = "Sign up - Career Advancement & Placement Track";
export const PT_FIELD_OF_INTEREST = "investment-banking";
export const EMI_MIN_SCORE = 680;
/** Application window shown on the apply page and the "hear from us by" date (48 h). */
export const REVIEW_WINDOW_MS = 172_800_000;

export const PT_STEPS = [
  {
    title: "Submit your application",
    body: "A short form about your skills, work and goals. Free, about 10 minutes.",
  },
  {
    title: "1:1 profile review with a mentor",
    body: "A mentor speaks to you and reviews your skills and past work. No entrance test.",
  },
  {
    title: "Honest verdict + custom plan",
    body: "You hear exactly where you stand and get a plan built around your gaps.",
  },
  {
    title: "Enrol and get placement-ready",
    body: "Profile work starts day one. Placement drives in 3–4 months.",
  },
] as const;

/** Admission stages shown in the portal tracker (live labels). */
export const ADMISSION_STAGES = [
  "Submit application",
  "Mentor profile review",
  "Verdict & custom plan",
  "Secure seat & join",
] as const;

export const SUPPORT_CATEGORIES = [
  "Application",
  "Mentor review call",
  "Fee & EMI",
  "Enrolment & classes",
] as const;

export const CONTACT = {
  phoneDisplay: "+91 9149364923",
  phoneHref: "tel:+919149364923",
  email: "finsckool@gmail.com",
  gst: "09AAHCG7008A1ZX",
  address: ["Plot No 62, 2nd Floor Saidulajab", "Westend Marg Lane No 2, New Delhi 110030"],
  company: "Gyanyug Edtech & Management Solutions Private Limited",
} as const;

export const SOCIAL = [
  { label: "Facebook", href: "https://www.facebook.com/finsckool" },
  { label: "X", href: "https://x.com/finsckool" },
  { label: "Instagram", href: "https://www.instagram.com/finsckool" },
  { label: "LinkedIn", href: "https://www.linkedin.com/company/finsckool/" },
] as const;

export const formatINR = (n: number) => n.toLocaleString("en-IN");
