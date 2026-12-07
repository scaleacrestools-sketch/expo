/** The optional training product. Fees are configured by an admin and are never hardcoded here. */
export const PROGRAM = {
  name: '90-Day Finance Career Accelerator',
  summary: 'An optional, practice-led programme for candidates whose assessment shows specific technical gaps.',
  months: [
    { n: 1, title: 'Technical Skill Acceleration', items: ['Advanced Excel', 'Financial Modeling', 'Financial Statements', 'Corporate Finance', 'DCF Valuation', 'Comparable Company Analysis', 'Investment Banking Fundamentals', 'Equity Research Fundamentals'] },
    { n: 2, title: 'Practical Industry Execution', items: ['Financial Modeling Projects', 'Equity Research Reports', 'Valuation Reports', 'Industry Analysis', 'US and Australian Projects (where available)', 'Bloomberg Terminal Exposure (where licensed)', 'FactSet Exposure (where licensed)', 'AI in Finance', 'Practical Case Studies'] },
    { n: 3, title: 'Career Launch', items: ['Final Finance Portfolio', 'Resume Optimisation', 'LinkedIn Profile Optimisation', 'Mock Interviews', 'Technical Interview Preparation', 'Practical Assessment', 'Career Mentorship', 'Employer Introductions', 'Placement Assistance'] },
  ],
  disclaimer: 'Placement assistance means preparation support and introductions where openings exist. It is not a guaranteed employment offer or salary.',
} as const;

export const EXAM_RULES = [
  'Take the assessment yourself, in a quiet room, without help from another person or device.',
  'Use a laptop or desktop with a working webcam and microphone. Keep your face visible throughout.',
  'Stay in full screen. Do not switch tabs, windows or applications.',
  'Copy, paste and right-click are disabled. Do not record or share the questions.',
  'Your answers are saved automatically. The timer keeps running if you close the window.',
  'When the time ends your answers are submitted automatically.',
  'Security events are logged and reviewed by a person. A flag is a signal for review, not proof of malpractice.',
] as const;
