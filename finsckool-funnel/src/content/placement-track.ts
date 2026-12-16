/**
 * Landing copy for the Placement Track. Every factual statement (fee, duration, packages,
 * people, companies, curriculum, FAQ answers) is taken verbatim from the live page on 16 Dec 2026.
 * Headline/label wording may be tightened, but facts must not be edited here without sign-off.
 * Known conflicts in this content are listed in docs/KNOWN-LIMITATIONS.md.
 */

export const HERO = {
  eyebrow: "New program · Applications open",
  title: ["Finance Career Advancement", "& Placement Track"],
  sub: "For people who have already learned finance. We fix your gaps and take you to a placement in 3–4 months.",
  bullets: [
    { bold: "Apply free.", rest: "A mentor reviews your profile on a 1:1 call" },
    { bold: "Get a custom plan", rest: "built only around your gaps" },
    { bold: "Go to placement drives", rest: "with a rebuilt CV and portfolio" },
  ],
  stat: { students: "40K+", placed: "87%" },
};

export const PLACED = [
  {
    name: "Prasoon Agarwal",
    role: "Financial Analyst",
    ctc: "₹12 LPA",
    photo: "/assets/image/home/hero-img/placements/prasoon-agarwal.png",
    logo: "/assets/image/home/hero-img/placements/arcesium-logo.png",
    company: "Arcesium",
  },
  {
    name: "Anurag Giri",
    role: "Valuation Analyst Associate",
    ctc: "₹6.2 LPA",
    photo: "/assets/image/home/hero-img/placements/anurag-giri.png",
    logo: "/assets/image/home/hero-img/placements/sundae-logo.png",
    company: "Sundae Capital Advisors",
  },
] as const;

export const STORY = {
  quote:
    "I thought a Masters from London would make the job easy. Back in India, the finance market was different. Finsckool told me honestly where I stood. That was my turning point.",
  highlight: "Finsckool told me honestly where I stood.",
  name: "Anurag Giri",
  meta: "Valuation Analyst Associate · Masters, London",
  badge: "Just placed · ₹6.2 LPA",
};

export const HIRING = [
  { name: "J.P. Morgan", src: "/assets/image/ib-program/hiring-partner/jp-morgan.webp" },
  { name: "HSBC", src: "/assets/image/ib-program/hiring-partner/hsbc-logo.webp" },
  { name: "MSCI", src: "/assets/image/ib-program/hiring-partner/MSCI.webp" },
  { name: "Aranca", src: "/assets/image/ib-program/hiring-partner/ARANCA.webp" },
  { name: "eClerx", src: "/assets/image/ib-program/hiring-partner/ECLERX.webp" },
  { name: "WNS", src: "/assets/image/ib-program/hiring-partner/WNS.webp" },
  { name: "Oracle", src: "/assets/image/ib-program/hiring-partner/ORACEL.webp" },
  { name: "Wipro", src: "/assets/image/ib-program/hiring-partner/wipro.webp" },
];

export const AUDIENCE = [
  {
    title: "Working professionals in IB & Equity Research",
    body: "You want a better role, firm or package, without starting a course from zero.",
  },
  {
    title: "Learners who trained somewhere else",
    body: "You have the certificate from another institute or college, but the job has not come.",
  },
];

export const DIFFERENT = {
  others: "“Placement help chahiye? Toh pehle course kharido.”",
  title: ["Finsckool mein", "ulta hai."],
  sub: ["We never ask you to buy a course first.", " Pehle apply karo, phir decide karo."],
  most: ["Buy a course worth lakhs first", "Placement is discussed after you pay", "Same syllabus for everyone", "Nobody tells you if you are ready"],
  track: ["Apply free. No course purchase first", "A mentor reviews your profile 1:1", "A plan built only for your gaps", "An honest verdict, even if it is \"not yet\""],
};

export const COMPARE = {
  columns: [
    { name: "Finsckool", program: "Placement Track", logo: "/assets/image/logo.webp", ours: true },
    { name: "Imarticus", program: "IB Operations (CIBOP)", logo: "/assets/image/placement-track/imarticus.webp" },
    { name: "Meritshot", program: "Investment Banking", logo: "/assets/image/placement-track/meritshot.png" },
    { name: "The WallStreet School", program: "IB & Financial Modelling", logo: "/assets/image/placement-track/twss.webp" },
  ],
  rows: [
    { label: "Built for", values: ["People who already learned finance", "Freshers entering IB operations", "Learners starting IB from scratch", "Learners starting modelling & IB"] },
    { label: "First step", values: ["Free application + mentor call", "Enrol in the course", "Enrol in the course", "Enrol in the course"] },
    { label: "Need to buy a full course?", values: [false, true, true, true], invert: true },
    { label: "Curriculum", values: ["Custom, only your gaps", "Fixed syllabus", "Fixed syllabus", "Fixed syllabus"] },
    { label: "Typical length", values: ["3–4 months", "3–6 months", "About 9 months", "About 180 hours"] },
    { label: "Placement work starts", values: ["Day one", "After training", "After training", "After completing the course"] },
    { label: "Honest readiness verdict before you pay", values: [true, false, false, false] },
  ] as { label: string; values: (string | boolean)[]; invert?: boolean }[],
  note: "Comparison prepared by Finsckool. Names and logos belong to their owners. Please check each institute's website for current details.",
};

export const MENTOR_CHECKS = [
  { title: "Financial modelling", body: "Models you have built and how you built them." },
  { title: "Valuation", body: "DCF, comps and how you defend a number." },
  { title: "Core finance", body: "Statements, ratios, accounting basics." },
  { title: "Interview readiness", body: "CV, communication, explaining your work." },
];

export const BENEFITS = [
  { title: "A plan made only for you", body: "Mentors design your track from your profile review. You skip everything you already know." },
  { title: "1:1 mentor reviews", body: "Industry analysts check your models and reports and keep you on pace." },
  { title: "Profile rebuilt from day one", body: "CV, LinkedIn and a portfolio of models, shaped for analyst roles." },
  { title: "Interview drills", body: "Technical and HR mocks modelled on how Indian finance firms really hire." },
  { title: "Placement drives", body: "We connect you with relevant openings from our hiring network that match your profile." },
  { title: "Honest progress checks", body: "Regular reviews that tell you straight whether you are ready to interview." },
];

export const SKILLS = [
  "Financial Analysis & Interpretation",
  "Financial Modeling (Excel)",
  "Valuation (DCF, Comparable, Precedent)",
  "Equity Research & Report Writing",
  "Technical Analysis",
  "Global Market Exposure (US & Australia)",
  "AI Tools in Finance",
  "M&A & Deal Structuring",
  "Pitch Deck & CIM Creation",
  "IPO & Fundraising (ECM/DCM)",
  "Industry & Sector Research",
  "Peer Benchmarking & Ratios",
  "Resume & Interview Preparation",
];

export interface Module {
  week?: string;
  title: string;
  groups: { week?: string; heading?: string; intro?: string; items: string[] }[];
}
export interface Phase {
  n: number;
  weeks: string;
  title: string;
  focus: string;
  outcome: string;
  edge: string;
  modules: Module[];
}

/** Curriculum verbatim from the live roadmap. One copy-paste bullet was removed from Phase 2 (see FUNNEL-AUDIT.md #9). */
export const ROADMAP: Phase[] = [
  {
    n: 1,
    weeks: "Week 1 – 3",
    title: "Foundational Learning",
    focus: "Investment banking and equity research foundations",
    outcome: "Understand core workflows, teams, and report structure",
    edge: "Build confidence with real analyst-style basics",
    modules: [
      {
        week: "Week 1",
        title: "Introduction to Investment Banking",
        groups: [
          {
            items: [
              "Overview of the Investment Banking industry",
              "Structure of an Investment Bank (Front Office, Middle Office, Back Office)",
              "Key functions: M&A, Underwriting, Capital Raising, IPOs, ECM, DCM",
              "Roles and responsibilities of Analysts & Associates",
            ],
          },
        ],
      },
      {
        week: "Week 2 – 3",
        title: "Introduction to Equity Research",
        groups: [
          {
            items: [
              "Understanding buy-side vs sell-side",
              "Equity research reports: types & structure",
              "Stock picking methodologies",
              "Sectors and industry classification",
              "Learn how to make a complete equity research report.",
            ],
          },
        ],
      },
    ],
  },
  {
    n: 2,
    weeks: "Week 4 – 6",
    title: "Market and Financial Data Analysis",
    focus: "Market behavior, charts, and financial statement reading",
    outcome: "Interpret ratios and technical indicators with clarity",
    edge: "Strengthen decision-making using data-backed signals",
    modules: [
      {
        week: "Week 4 – 5",
        title: "Technical Analysis (Basic to Advanced)",
        groups: [
          { heading: "Basic", items: ["Chart types: Line, Bar, Candlestick", "Trends, support & resistance, volume", "Indicators: Moving Averages, MACD, RSI, Bollinger Bands"] },
          { heading: "Advanced", items: ["Elliott Wave Theory", "Fibonacci retracement", "Divergences", "Pattern Recognition", "Case Studies on U.S & Australian stocks."] },
        ],
      },
      {
        week: "Week 6",
        title: "Financial Statement Analysis with Advanced Ratios",
        groups: [
          {
            items: [
              "Income Statement, Balance Sheet, Cash Flow",
              "Profitability: ROE, ROA, Gross Margin, EBITDA Margin",
              "Efficiency: Asset Turnover, Inventory Turnover",
              "Liquidity & Solvency: Current Ratio, Interest Coverage",
              "Valuation: EV/EBITDA, P/E, P/BV",
              "Common Size Statements and Trend Analysis",
            ],
          },
        ],
      },
    ],
  },
  {
    n: 3,
    weeks: "Week 7 – 10",
    title: "Financial Modelling Core",
    focus: "Hands-on financial modeling with valuation frameworks",
    outcome: "Create integrated 3-statement and DCF models",
    edge: "Develop practical spreadsheet skills expected by employers",
    modules: [
      {
        title: "Building Financial Models from Scratch",
        groups: [
          { week: "Week 7", heading: "Excel Training", items: ["Shortcuts, formatting, formulas, dynamic modeling"] },
          {
            week: "Week 8 – 9",
            heading: "Modelling Structure",
            items: ["Historical financials input and analysis", "Debt schedules, interest calculations", "Depreciation schedules, working capital", "Assumption building", "Revenue and cost projections"],
          },
          {
            week: "Week 10",
            heading: "Outputs",
            items: ["3-Statement Integrated Financial Model", "DCF Valuation Model", "Sensitivity & Scenario Analysis", "Valuation Summary & Presentation Sheet"],
          },
        ],
      },
    ],
  },
  {
    n: 4,
    weeks: "Week 11 – 12",
    title: "Tech-Enabled Finance",
    focus: "AI-enabled workflows for finance research and analysis",
    outcome: "Use tools to summarize filings and automate insights",
    edge: "Work faster with modern research and productivity methods",
    modules: [
      {
        title: "Leveraging AI in Investment Banking & Equity Research",
        groups: [
          {
            items: ["Financial report summarization", "Data scraping from EDGAR, ASX, Yahoo Finance", "Automated ratio analysis", "NLP for sentiment analysis from news/filings"],
          },
        ],
      },
    ],
  },
  {
    n: 5,
    weeks: "Week 13 – 15",
    title: "Industry Research and Valuation",
    focus: "Sector-driven valuation and benchmarking projects",
    outcome: "Prepare structured industry reports and valuation decks",
    edge: "Apply valuation logic across multiple industries",
    modules: [
      {
        title: "Industrial Valuation Projects",
        groups: [
          {
            items: [
              "Sector-specific modelling: Banking, Pharma, Tech, Mining",
              "Valuation techniques per sector",
              "Peer comparison and benchmarking",
              "Preparing industry reports (PDF & Slide Decks)",
            ],
          },
        ],
      },
    ],
  },
  {
    n: 6,
    weeks: "Week 16 – 18",
    title: "Practical Learning & Mentorship",
    focus: "Mentor-guided practical work and live project exposure",
    outcome: "Execute real-world tasks on global company cases",
    edge: "Gain execution confidence through guided feedback",
    modules: [
      {
        week: "Week 16",
        title: "Internship Experience from In-House I.B Firm",
        groups: [
          {
            items: [
              "Work on live deal evaluation, pitch books, comparables",
              "Hands-on client communication insights",
              "Mock analyst tasks: Industry scan, CIM writing, screening",
            ],
          },
        ],
      },
      {
        week: "Week 17 – 18",
        title: "Projects on US and Australian Companies",
        groups: [
          {
            items: [
              "Real-world valuation of 4-5 companies from US & AUS",
              "Financial Analysis",
              "Executive Summary",
              "Valuation and Investment Thesis",
              "Company Overview",
              "Reviews and feedback by Mentor with 7+ years' experience",
            ],
          },
        ],
      },
    ],
  },
  {
    n: 7,
    weeks: "Week 19 – 20",
    title: "Career Launch & Final Portfolio",
    focus: "Portfolio building and interview readiness preparation",
    outcome: "Compile models, reports, and career-ready profile assets",
    edge: "Enter hiring conversations with a strong proof-of-work",
    modules: [
      {
        title: "Portfolio & Career Preparation",
        groups: [
          {
            intro: "Build a strong portfolio including:",
            items: [
              "5 full financial models (DCF, Relative Valuations)",
              "5 Equity Research Reports",
              "5 Technical Analysis reports",
              "1 Industry Valuation Deck",
              "Resume crafting for IB/ER roles",
              "Linkedin and networking strategies",
              "Mock interviews (HR + Technical + Case)",
              "Certificates and Recommendation Letters",
            ],
          },
        ],
      },
    ],
  },
];

export const CERTIFICATE = {
  body: "On successful completion of our Finance Career Advancement & Placement Track, you receive a Finsckool certificate that validates your skills in financial modelling, valuation and equity research.",
  points: ["Earn a verified Finsckool certificate", "Back it with a portfolio of mentor-reviewed models", "Showcase it on LinkedIn and get noticed by recruiters"],
};

export const FEE = {
  amount: 55000,
  note: "Applying is free. You pay only after you are selected.",
  options: [
    { title: "One-time payment", body: "Pay the full fee once when you enrol." },
    { title: "6-month EMI", body: "Split the fee into 6 monthly payments." },
  ],
  emi: "EMI needs a credit score of 680 or above. Below 680, you can join with the one-time payment.",
};

export const OUTCOMES = {
  role: "Investment Banking Analyst",
  roleSub: "Step into one of the most rewarding careers in finance with the right mentor and curriculum.",
  average: { value: "9", label: "Average package", sub: "Entry-level Investment Banking Analyst" },
  highest: { value: "12", label: "Highest at Finsckool", sub: "Earned by our top-performing learners" },
};

export const MENTOR = {
  name: "Nikhil Agarwal",
  photo: "/assets/image/ib-program/NIKHIL.webp",
  tagline: "Industry expert with 7+ years across U.S. & Australian projects.",
  facts: ["100K+ Students Trained", "U.S. & Australian Projects", "MBA (Finance)"],
  quote:
    "I'm Nikhil, an MBA (Finance) with expertise in equity research, financial modeling, and global markets across the U.S., India & Australia. With experience at TPG Capital and MarketOne, I mentor aspiring professionals through high-quality, accessible learning in finance, research, and portfolio management.",
};

export const FAQS = [
  { q: "Do I have to buy a course to get placement support?", a: "No. You first apply for free and a mentor reviews your profile. Only if you are selected do you decide about enrolling." },
  { q: "Is there an entrance test?", a: "No. Selection is through your application and a 1:1 profile review call with an industry mentor." },
  {
    q: "Who can apply?",
    a: "Working professionals in investment banking and equity research, and anyone who has already learned financial modelling, IB, equity research or core finance elsewhere.",
  },
  {
    q: "What happens if I am not selected?",
    a: "We will tell you honestly where you fall short. You may get the option of a 3-month crash course. Taking it is entirely your choice.",
  },
  { q: "How long does the track take?", a: "Most learners finish in 3–4 months. Your mentor builds the plan around your gaps, so the exact length depends on you." },
  { q: "What is the fee?", a: "₹55,000 + GST. You can pay once, or through a 6-month EMI. EMI needs a credit score of 680 or above." },
  {
    q: "Is placement guaranteed?",
    a: "We don't make empty promises. We only enrol people we believe we can place, we work on your profile from day one, and we connect you with relevant finance openings.",
  },
];
