import { z } from "zod";

const name = z.string().trim().min(2, "Please enter a name (at least 2 characters).").max(80).regex(/^[\p{L}\p{M} .'-]+$/u, "Please use letters only.");
const mobile = z.string().trim().transform((v) => v.replace(/[\s-]/g, "").replace(/^(\+91|91|0)(?=\d{10}$)/, "")).pipe(z.string().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number."));
const email = z.string().trim().toLowerCase().email("Enter a valid email address.").max(120);
const optionalEmail = z.union([z.literal(""), email]).optional().transform((v) => v || undefined);
const text = (max: number) => z.string().trim().max(max);
const attribution = z.record(z.string(), z.string().max(300)).optional();
/** Honeypot: real users leave it empty. */
const hp = z.string().max(0).optional();

export const CLASS_OPTIONS = ["Play Group / Nursery", "LKG / UKG", "Class 1–5", "Class 6–8", "Class 9–10", "Class 11–12"] as const;
export const SCHOOL_TYPE_OPTIONS = ["Day school", "Boarding school", "Play school / Preschool", "Student hostel", "Not sure yet"] as const;
export const INSTITUTION_TYPES = ["Day school", "Boarding school", "Play school / Preschool", "Student hostel", "Other education institution"] as const;
export const SPONSOR_CATEGORIES = ["EdTech", "Interactive smart boards", "School furniture", "Education publishing", "School technology", "Uniforms", "Children's learning brand", "Educational services", "Family-oriented business", "Other"] as const;

export const parentRegistrationSchema = z.object({
  eventId: z.string().min(1),
  name,
  mobile,
  email: optionalEmail,
  /** The short hero form sets `quick`; it does not ask for locality or school type. */
  quick: z.boolean().default(false),
  locality: text(80).optional(),
  classSought: z.enum(CLASS_OPTIONS, { message: "Please choose a class." }),
  schoolType: z.union([z.literal(""), z.enum(SCHOOL_TYPE_OPTIONS)]).optional().transform((v) => v || undefined),
  preferredDay: z.string().min(1, "Please choose a day."),
  consentEvent: z.literal(true, { message: "We need your consent to send your entry pass and event updates." }),
  consentShare: z.boolean().default(false),
  consentMarketing: z.boolean().default(false),
  attribution, hp,
}).superRefine((d, ctx) => {
  if (d.quick) return;
  if (!d.locality || d.locality.length < 2) ctx.addIssue({ code: "custom", path: ["locality"], message: "Please tell us your city or locality." });
  if (!d.schoolType) ctx.addIssue({ code: "custom", path: ["schoolType"], message: "Please choose a school type." });
});

export const exhibitorLeadSchema = z.object({
  eventId: z.string().optional(),
  name,
  institution: text(120).min(2, "Please enter your school or institution name."),
  designation: text(80).min(2, "Please enter your designation."),
  mobile,
  email,
  institutionType: z.enum(INSTITUTION_TYPES, { message: "Please choose an institution type." }),
  city: text(80).min(2, "Please enter your city."),
  preferredCity: text(40).min(2, "Please choose an exhibition city."),
  stallPackage: z.enum(["basic", "corner", "double", "custom", "guidance"], { message: "Please choose a stall option." }),
  stallCount: z.coerce.number().int().min(1).max(10).default(1),
  preferredStall: z.coerce.number().int().min(1).max(500).optional().or(z.literal("").transform(() => undefined)),
  requirements: text(1000).optional(),
  consentContact: z.literal(true, { message: "Please agree to be contacted about your enquiry." }),
  attribution, hp,
});

export const sponsorEnquirySchema = z.object({
  name,
  company: text(120).min(2, "Please enter your company name."),
  designation: text(80).min(2, "Please enter your designation."),
  category: z.enum(SPONSOR_CATEGORIES, { message: "Please choose a category." }),
  mobile,
  email,
  preferredCity: text(40).min(2, "Please choose an event city."),
  interest: text(200).optional(),
  requirements: text(1000).optional(),
  consentContact: z.literal(true, { message: "Please agree to be contacted about your enquiry." }),
  attribution, hp,
});

export const cityInterestSchema = z.object({
  citySlug: z.string().min(2).max(40),
  name,
  mobile,
  role: z.enum(["Parent", "School", "Sponsor"], { message: "Please choose one." }),
  consentContact: z.literal(true, { message: "Please agree to be notified." }),
  attribution, hp,
});

export type FieldErrors = Record<string, string>;
export function flattenErrors(err: z.ZodError): FieldErrors {
  const out: FieldErrors = {};
  for (const issue of err.issues) { const k = String(issue.path[0] ?? "form"); if (!out[k]) out[k] = issue.message; }
  return out;
}
