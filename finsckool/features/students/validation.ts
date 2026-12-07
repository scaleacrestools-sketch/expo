import { z } from 'zod';

/** Indian mobile numbers: 10 digits starting 6-9, optional +91 / 91 / 0 prefix. Returns the bare 10 digits or null. */
export function normalizeIndianPhone(input: string): string | null {
  const digits = (input || '').replace(/[\s\-()]/g, '');
  const m = digits.match(/^(?:\+?91|0)?([6-9]\d{9})$/);
  return m ? m[1] : null;
}

const phone = z.string().refine((v) => normalizeIndianPhone(v) !== null, 'Enter a valid 10-digit Indian mobile number');
const optNum = (max: number) => z.union([z.literal(''), z.coerce.number().min(0).max(max)]).optional();

export const personalSchema = z.object({
  name: z.string().trim().min(2, 'Enter your full name').max(80),
  email: z.string().trim().email('Enter a valid email address'),
  phone,
  city: z.string().trim().min(2, 'Enter your city').max(60),
  state: z.string().min(2, 'Select your state'),
});

export const educationSchema = z.object({
  candidateType: z.enum(['STUDENT', 'FRESHER', 'WORKING_PROFESSIONAL', 'CAREER_SWITCHER'], { message: 'Select the option that describes you' }),
  qualification: z.string().min(2, 'Select your highest qualification'),
  college: z.string().trim().max(120).optional(),
  course: z.string().trim().max(120).optional(),
  graduationYear: z.union([z.literal(''), z.coerce.number().int().min(1990).max(2035)]).optional(),
  company: z.string().trim().max(120).optional(),
  designation: z.string().trim().max(120).optional(),
  experienceYears: optNum(45),
  currentCtc: optNum(500),
  expectedCtc: optNum(500),
}).superRefine((v, ctx) => {
  if (v.candidateType === 'WORKING_PROFESSIONAL' || v.candidateType === 'CAREER_SWITCHER') {
    if (!v.company) ctx.addIssue({ code: 'custom', path: ['company'], message: 'Enter your current company' });
    if (!v.designation) ctx.addIssue({ code: 'custom', path: ['designation'], message: 'Enter your designation' });
    if (v.experienceYears === '' || v.experienceYears == null) ctx.addIssue({ code: 'custom', path: ['experienceYears'], message: 'Enter your total experience' });
  } else if (!v.college) {
    ctx.addIssue({ code: 'custom', path: ['college'], message: 'Enter your college or university' });
  }
});

export const interestSchema = z.object({
  domains: z.array(z.string()).min(1, 'Select at least one career interest'),
  careerGoals: z.string().trim().max(600).optional(),
  preferredIndustry: z.string().trim().max(120).optional(),
  knowledgeLevel: z.string().min(1, 'Select your current knowledge level'),
  previousTraining: z.string().trim().max(300).optional(),
});

export const consentSchema = z.object({
  terms: z.literal(true, { message: 'You must accept the terms to continue' }),
  proctoring: z.literal(true, { message: 'Proctoring consent is required to take the assessment' }),
  trainingDisclosure: z.literal(true, { message: 'Please acknowledge this disclosure' }),
  marketing: z.boolean().optional(),
});

export const registrationSchema = z.object({
  personal: personalSchema, education: educationSchema, interest: interestSchema, consent: consentSchema,
  attribution: z.record(z.string(), z.string().max(500)).optional(),
});
export type RegistrationInput = z.infer<typeof registrationSchema>;
