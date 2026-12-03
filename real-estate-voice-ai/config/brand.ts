/**
 * Central brand configuration.
 * The product name is not finalized — change `name` here and it updates across the site.
 */
export const brand = {
  name: "[Product Name]",
  shortName: "[Product Name]",
  tagline: "AI-Powered Real Estate Sales Operating System",
  description:
    "An AI-powered real estate sales operating system that automates sales calls, qualifies property buyers, books site visits and keeps your CRM updated.",
  agentName: "Aria",
  domain: "example.com",
  contact: {
    email: "hello@example.com",
    phone: "+91 00000 00000",
    address: "Bengaluru, India",
  },
  /** Form endpoint configuration. `netlify` uses Netlify Forms; `simulated` is for preview builds. */
  form: {
    mode: (process.env.NEXT_PUBLIC_FORM_MODE ?? "simulated") as "netlify" | "simulated",
    netlifyFormName: "demo-request",
  },
  /** Demo audio files — place real recordings in public/assets/audio. Missing files trigger the labeled fallback. */
  audio: {
    basePath: "/assets/audio",
  },
  social: [] as { label: string; href: string }[],
} as const;

export type Brand = typeof brand;
