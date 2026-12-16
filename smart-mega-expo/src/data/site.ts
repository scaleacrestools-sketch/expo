export const site = {
  name: "Smart Mega School Admission Expo & Kids Carnival",
  shortName: "Smart Mega School Admission Expo",
  organiser: "Smart Vision – Event & Promotions",
  tagline: "India's school admission exhibition platform",
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, ""),
  contact: { person: "Mohit Sharma", phoneDisplay: "+91 96502 47210", phoneE164: "+919650247210", whatsapp: "919650247210" },
  // Office address and social profiles are intentionally empty until the organiser supplies them.
  social: [] as { label: string; href: string }[],
};

export const whatsappLink = (message: string, number = site.contact.whatsapp) =>
  `https://wa.me/${number}?text=${encodeURIComponent(message)}`;

export const nav = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/about-us" },
  { label: "Our Exhibitions", href: "/events", children: "cities" as const },
  { label: "For Parents", href: "/for-parents", children: [
    { label: "Why visit", href: "/for-parents" },
    { label: "Participating schools", href: "/participating-schools" },
    { label: "School Passport", href: "/school-passport" },
    { label: "FAQs", href: "/faqs" },
  ] },
  { label: "For Schools", href: "/exhibit-with-us", children: [
    { label: "Exhibit with us", href: "/exhibit-with-us" },
    { label: "Stall packages", href: "/exhibit-with-us#packages" },
    { label: "Floor plan", href: "/events/agra/2027/floor-plan" },
    { label: "Awards & Lucky Draw", href: "/school-excellence-awards" },
  ] },
  { label: "Kids Carnival", href: "/kids-carnival" },
  { label: "Sponsors & Partners", href: "/sponsorship" },
  { label: "Contact Us", href: "/contact-us" },
];
