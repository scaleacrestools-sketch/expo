/** Global settings. Every value below is taken from svepindia.com (see docs/content-inventory.md). */
export const site = {
  name: "Smart Vision Event & Promotions",
  legalName: "Smart Vision Event and Promotions",
  short: "Smart Vision",
  descriptor: "Event & Promotions",
  url: (process.env.NEXT_PUBLIC_SITE_URL || "https://svepindia.com").replace(/\/$/, ""),
  title: "Smart Vision Event & Promotions | Corporate Event Management Company, Agra & Delhi NCR",
  description:
    "Smart Vision Event & Promotions plans and delivers corporate events, conferences, MICE, exhibitions, brand promotions, Bollywood artist shows and weddings across India. 22+ years, 1,200+ events. Offices in Agra and New Delhi.",
  phones: [
    { display: "+91 96341 26260", e164: "+919634126260" },
    { display: "+91 98107 00800", e164: "+919810700800" },
  ],
  email: "svepindia@gmail.com",
  offices: [
    { label: "Head Office", city: "Agra", lines: ["2nd Floor, Vimal Tower", "Sanjay Palace", "Agra 282005, Uttar Pradesh"], postal: "282005", region: "Uttar Pradesh", street: "2nd Floor, Vimal Tower, Sanjay Palace" },
    { label: "Branch Office", city: "New Delhi", lines: ["2nd Floor, Lake Works", "Westend Marg, Saket", "New Delhi 110030"], postal: "110030", region: "Delhi", street: "2nd Floor, Lake Works, Westend Marg, Saket" },
  ],
  /** Official profiles. The old site only linked V3 Events profiles (a different brand), so none are shown until SVEP confirms its own. */
  social: [] as { label: string; href: string }[],
  stats: [
    { value: "22", suffix: "+", label: "Years in the event industry" },
    { value: "1,200", suffix: "+", label: "Events managed across India" },
    { value: "800", suffix: "+", label: "Corporate events" },
    { value: "400", suffix: "+", label: "Musical concerts" },
    { value: "250", suffix: "+", label: "Weddings" },
  ],
};

export const nav = [
  { label: "About", href: "/about-us" },
  { label: "Services", href: "/services", menu: "services" as const },
  { label: "Our Work", href: "/our-work" },
  { label: "Events", href: "/events" },
  { label: "Gallery", href: "/gallery" },
  { label: "Insights", href: "/insights" },
  { label: "Contact", href: "/contact-us" },
];

export const telHref = (i = 0) => `tel:${site.phones[i].e164}`;
export const mailHref = (subject?: string) => `mailto:${site.email}${subject ? `?subject=${encodeURIComponent(subject)}` : ""}`;
