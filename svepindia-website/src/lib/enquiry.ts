import { z } from "zod";

/** Shared by the browser form and the API route, so both apply the same rules. */
export const enquirySchema = z.object({
  name: z.string().trim().min(2, "Please enter your full name.").max(80),
  email: z.string().trim().email("Please enter a valid email address.").max(120),
  phone: z
    .string()
    .trim()
    .transform((v) => v.replace(/[\s\-()]/g, ""))
    .refine((v) => /^(\+?91)?[6-9]\d{9}$|^\+[1-9]\d{7,14}$/.test(v), "Please enter a valid phone number, for example 98765 43210."),
  company: z.string().trim().max(120).optional().default(""),
  enquiryType: z.string().trim().min(1, "Please choose what your enquiry is about.").max(60),
  city: z.string().trim().max(60).optional().default(""),
  eventDate: z.string().trim().max(40).optional().default(""),
  message: z.string().trim().min(10, "Please tell us a little about your event (at least 10 characters).").max(2000),
  consent: z.literal(true, { errorMap: () => ({ message: "Please agree so that we can reply to you." }) }),
  source: z.string().trim().max(200).optional().default(""),
  utm: z.record(z.string().max(200)).optional().default({}),
  // Spam traps: `website` must stay empty, `startedAt` must be a few seconds old.
  website: z.string().max(500).optional().default(""),
  startedAt: z.number().int().positive(),
});

export type Enquiry = z.infer<typeof enquirySchema>;
export type FieldErrors = Partial<Record<keyof Enquiry, string>>;

export function fieldErrors(error: z.ZodError): FieldErrors {
  const out: FieldErrors = {};
  for (const issue of error.issues) {
    const key = issue.path[0] as keyof Enquiry;
    if (key && !out[key]) out[key] = issue.message;
  }
  return out;
}
