export const DEMO_MODE = process.env.NEXT_PUBLIC_DEMO_MODE !== 'false';
export const APP_NAME = 'Finsckool Assessment Platform';
export const PRODUCT_LABEL = 'Assessment & Career Management';
export const BRAND = { name: 'FINSCKOOL', tagline: 'The School of Finance', site: 'https://finsckool.com/' };
export const TIMEZONE = 'Asia/Kolkata';
export const SUPPORT_EMAIL = 'support@finsckool.com';

export const SUBJECTS = [
  'Accounting and Finance Fundamentals', 'Financial Modeling', 'Equity Research', 'Investment Banking',
  'Corporate Finance', 'Valuation', 'Financial Statement Analysis', 'Excel for Finance', 'AI in Finance',
  'Practical Finance Case Studies',
] as const;

/** Reporting buckets used by the default blueprint. */
export const BLUEPRINT_SUBJECTS = [
  { subject: 'Accounting and Finance Fundamentals', count: 10 },
  { subject: 'Financial Modeling', count: 10 },
  { subject: 'Equity Research', count: 10 },
  { subject: 'Investment Banking', count: 10 },
  { subject: 'Valuation', count: 5 },
  { subject: 'Practical Finance and AI', count: 5 },
];

export const DOMAINS = [
  'Investment Banking', 'Equity Research', 'Financial Modeling', 'Financial Analysis', 'Valuation',
  'Portfolio Management', 'AI in Finance', 'Other Finance Roles',
];

export const INDIAN_STATES = [
  'Andhra Pradesh', 'Assam', 'Bihar', 'Chandigarh', 'Chhattisgarh', 'Delhi', 'Goa', 'Gujarat', 'Haryana',
  'Himachal Pradesh', 'Jammu and Kashmir', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra',
  'Odisha', 'Punjab', 'Rajasthan', 'Tamil Nadu', 'Telangana', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal', 'Other',
];

export const CRM_STAGES = [
  'New Candidate', 'Registration Completed', 'Payment Pending', 'Payment Successful', 'Assessment Available',
  'Assessment Started', 'Assessment Completed', 'Security Review', 'Result Available', 'Counselling Pending',
  'Counselling Booked', 'Counselling Completed', 'Training Recommended', 'Training Enrolled', 'Placement Screening',
  'Interview Scheduled', 'Offer Received', 'Placed',
];
