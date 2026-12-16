/**
 * Links to pages outside this funnel. In the real Finsckool app NEXT_PUBLIC_MAIN_SITE_URL is empty and
 * links stay relative; in a standalone preview they resolve to the live site so nothing 404s.
 */
const MAIN = (process.env.NEXT_PUBLIC_MAIN_SITE_URL || "").replace(/\/$/, "");
export const siteHref = (path: string) => (MAIN ? `${MAIN}${path}` : path);
export const isExternal = (href: string) => /^https?:\/\//.test(href);

/** Program menu — mapping corrected (the live dropdown is shifted by one item, see FUNNEL-AUDIT.md). */
export const PROGRAMS = [
  { title: "IB & Equity Research", tag: "Job Guarantee Program", path: "/programs/ib-program" },
  { title: "Finance Career Advancement & Placement Track", tag: "New · For people who already learned finance", path: "/finance-career-advancement-and-placement-track", internal: true },
  { title: "Financial Modeling Certification", tag: "Certification Program", path: "/programs/certification-program" },
  { title: "Ratio Analysis", tag: "Crash Course", path: "/programs/ratio-analysis" },
  { title: "Stock Market & Technical Analysis", tag: "Crash Course", path: "/programs/stock-market" },
  // "Soft Skills — Crash Course" omitted: no page exists on finsckool.com (404). See KNOWN-LIMITATIONS.md.
] as const;

export const NAV = [
  { label: "Research Reports", path: "/reports" },
  { label: "Blogs", path: "/blog" },
  { label: "About Us", path: "/about-us" },
] as const;

export const FOOTER_LINKS = [
  { label: "About Us", path: "/about-us" },
  { label: "Our Team", path: "/our-team" },
  { label: "Placements", path: "/finance-career-advancement-and-placement-track#outcomes", internal: true },
  { label: "Student Success", path: "/finance-career-advancement-and-placement-track#stories", internal: true },
  { label: "Blogs & Resources", path: "/blog" },
  { label: "Contact Us", path: "/contact-us" },
] as const;

export const LEGAL_LINKS = [
  { label: "Privacy Policy", path: "/privacy-policy" },
  { label: "Job Guarantee Terms & Conditions", path: "/job-guarantee-terms-and-conditions" },
  { label: "Refund Policy", path: "/refund-policy" },
  { label: "About Gyanyug EdTech", path: "/about-gyanyug" },
] as const;
