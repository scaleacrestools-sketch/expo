import type { City, EventEdition, Stall, StallZone } from "@/lib/types";

/**
 * Cities and event editions.
 * This file is the seed / static source for the public site. When a database is
 * configured the same shapes are served from the `cities` and `events` collections
 * (see docs/database-schema.md), so adding a city or an edition never needs new pages.
 */
/**
 * Switch for cities that have no announced edition yet (Delhi, Gurugram, Ghaziabad, Lucknow, Ahmedabad).
 * `false` hides them everywhere: menus, footer, city pages, sitemap, forms. Set to `true` to show them again.
 * A city with an edition in `events` is always shown.
 */
export const SHOW_PLANNED_CITIES = false;

const allCities: City[] = [
  { id: "city_agra", slug: "agra", name: "Agra", state: "Uttar Pradesh", phase: 1, statusLabel: "Upcoming Exhibition", blurb: "The first edition. 30–31 January 2027 at Holiday Inn Agra, MG Road.", image: "cityAgra" },
  { id: "city_delhi", slug: "delhi", name: "Delhi", state: "Delhi NCR", phase: 2, statusLabel: "Planned Expansion", blurb: "Planned for the next phase. Dates and venue will be announced once confirmed.", image: "cityDelhi" },
  { id: "city_gurugram", slug: "gurugram", name: "Gurugram", state: "Haryana", phase: 2, statusLabel: "Planned Expansion", blurb: "Planned for the next phase. Dates and venue will be announced once confirmed.", image: "cityGurugram" },
  { id: "city_ghaziabad", slug: "ghaziabad", name: "Ghaziabad", state: "Uttar Pradesh", phase: 2, statusLabel: "Planned Expansion", blurb: "Planned for the next phase. Dates and venue will be announced once confirmed.", image: "cityGhaziabad" },
  { id: "city_lucknow", slug: "lucknow", name: "Lucknow", state: "Uttar Pradesh", phase: 3, statusLabel: "Future Edition", blurb: "A future edition is planned. No date or venue has been announced.", image: "cityLucknow" },
  { id: "city_ahmedabad", slug: "ahmedabad", name: "Ahmedabad", state: "Gujarat", phase: 3, statusLabel: "Future Edition", blurb: "A future edition is planned. No date or venue has been announced.", image: "cityAhmedabad" },
];


const agra2027: EventEdition = {
  id: "evt_agra_2027",
  citySlug: "agra",
  edition: "2027",
  year: 2027,
  name: "Smart Mega School Admission Expo & Kids Carnival 2027",
  status: "registration-open",
  registrationStatus: "open",
  startsAt: "2027-01-30T10:00:00+05:30",
  endsAt: "2027-01-31T18:00:00+05:30",
  dateLabel: "30–31 January 2027",
  daysLabel: "Saturday & Sunday",
  timingLabel: "10 AM – 6 PM, both days",
  venue: { name: "Holiday Inn Agra", address: "MG Road (near Hari Parwat Crossing), Agra", mapsQuery: "Holiday Inn Agra MG Road" },
  admissionSession: "2027–28",
  classes: "Play Group to Class 12",
  totalStalls: 50,
  familyRegistrationTarget: "1,000+",
  entry: "Free for visiting families",
  schools: [], // No participating schools are confirmed yet. Never seed fictional schools here.
  // Source: exhibitor brochure, page 4 ("Stall Types. Clear Prices.") and page 6 ("4 Simple Steps").
  stallPackages: [
    { id: "basic", name: "Basic Stall", priceInr: 40000, basePriceInr: 33898, gstNote: "including 18% GST", priceNote: "₹33,898 + 18% GST", size: "2 m × 2 m", height: "2.5 m", openSides: "One side open", bookingAmountInr: 5000, balanceInr: 35000 },
    { id: "corner", name: "Premium Stall", priceInr: 45000, basePriceInr: 38136, gstNote: "including 18% GST", priceNote: "₹38,136 + 18% GST", size: "2 m × 2 m", height: "2.5 m", openSides: "Two sides open", limited: true, bookingAmountInr: 5000, balanceInr: 40000 },
    { id: "double", name: "Double Stall", priceInr: 80000, basePriceInr: 67796, gstNote: "including 18% GST", priceNote: "₹67,796 + 18% GST", size: "4 m × 2 m", height: "2.5 m", openSides: "Two basic stalls joined", limited: true, bookingAmountInr: 5000, balanceInr: 75000 },
    { id: "custom", name: "Customised Stall", priceInr: null, basePriceInr: null, gstNote: "price on request", priceNote: "Check availability before booking", size: "As required", height: "As required", openSides: "Your own size or design", bookingAmountInr: null, balanceInr: null },
  ],
  stallInclusions: [
    "2 m × 2 m Octanorm stall",
    "Fascia name board with your school name",
    "1 table and 4 chairs (2 for your staff, 2 for parents)",
    "2 spotlights, 1 power socket and 1 dustbin",
    "Morning tea, lunch and evening tea with cookies for 2 staff, both days",
    "Access to the shared meeting area",
  ],
  schoolInclusions: [
    "Listing in the event brochure",
    "Featured in our parent ads and social media",
    "Part of the School Passport trail",
    "2 exhibitor passes",
    "Visitor lead data in Excel, emailed within 2 working days after the event",
  ],
  chargeableExtras: [
    "Backdrop branding (back wall print)",
    "TV with stand, extra electrical items and extra power load",
    "Fabrication or any change to the stall design",
    "Standees outside your stall area (with permission)",
  ],
  tokenAmountInr: 5000,
  bookingPolicy: [
    "Pay ₹5,000 as token money. Your stall is held for 7 days once the token amount is received.",
    "Pay the balance within 7 days, or pay the full amount at booking. Every payment must be complete by 15 January 2027.",
    "Stall numbers are allotted on full payment, first come, first served. Paying in full gives you first choice of stall position.",
    "Additional fabrication and power charges apply separately.",
    "All payments are non-refundable.",
    "Pay by bank transfer or UPI only; cash transactions are not permitted. A GST invoice is provided.",
    "Only 50 stalls in total.",
  ],
  balanceDeadlineLabel: "15 January 2027",
  sponsorshipPackages: [], // Managed in admin. Nothing is published until the organiser approves packages.
  // Source: exhibitor brochure, page 5 ("The Event at a Glance").
  schedule: [
    { id: "day1", label: "Day 1", dateLabel: "Saturday, 30 January 2027", theme: "Opening Day", items: ["Opening ceremony", "Expo open", "Kids Carnival, free for visiting families"],
      timings: [["Stall possession (exhibitors)", "9:00 AM"], ["Opening ceremony", "9:30 AM"], ["Expo open", "10:00 AM – 6:00 PM"], ["Kids Carnival", "10:00 AM – 6:00 PM"], ["Hall closes", "6:30 PM"]] },
    { id: "day2", label: "Day 2", dateLabel: "Sunday, 31 January 2027", theme: "Awards & Lucky Draw", items: ["Expo open", "Kids Carnival, free for visiting families", "Awards, prizes and lucky draw"],
      timings: [["Expo open", "10:00 AM – 6:00 PM"], ["Kids Carnival", "10:00 AM – 6:00 PM"], ["Awards, prizes and lucky draw", "5:30 PM – 7:00 PM"]] },
  ],
  contact: { person: "Mohit Sharma", phoneDisplay: "+91 96502 47210", phoneE164: "+919650247210", whatsapp: "919650247210" },
  gallery: [],
  brochureUrl: undefined,
  floorPlanApproved: false,
  seo: {
    title: "School Admission Expo Agra 2027 | 30–31 January, Holiday Inn Agra",
    description: "Smart Mega School Admission Expo & Kids Carnival, Agra: 30–31 January 2027 at Holiday Inn, MG Road. Meet schools for admissions 2027–28, Play Group to Class 12. Free family entry.",
  },
};

export const events: EventEdition[] = [agra2027];

/** Cities shown on the site (see SHOW_PLANNED_CITIES). */
export const cities: City[] = allCities.filter((c) => SHOW_PLANNED_CITIES || events.some((e) => e.citySlug === c.slug));

export const getCity = (slug: string) => cities.find((c) => c.slug === slug);
export const getEvent = (citySlug: string, edition: string) => events.find((e) => e.citySlug === citySlug && e.edition === edition);
export const getEventsForCity = (citySlug: string) => events.filter((e) => e.citySlug === citySlug);
export const getEventById = (id: string) => events.find((e) => e.id === id);
/** The edition the national site highlights: the nearest announced, not-yet-finished event. */
export const getFeaturedEvent = () => events.find((e) => !["completed", "cancelled", "planned"].includes(e.status)) ?? events[0];
export const eventPath = (e: EventEdition, sub = "") => `/events/${e.citySlug}/${e.edition}${sub ? `/${sub}` : ""}`;

export const eventStatusLabel: Record<EventEdition["status"], string> = {
  planned: "Planned",
  "coming-soon": "Coming Soon",
  "registration-open": "Registration Open",
  "booking-open": "Booking Open",
  live: "Live Now",
  completed: "Completed",
  cancelled: "Cancelled",
  postponed: "Postponed",
};

/**
 * Stall layout for Agra 2027, following page 5 of the exhibitor brochure:
 * 45 numbered stalls of 2 m × 2 m (the brochure counts 50 with a 5-stall reserve).
 * Premium stalls (two sides open) are the ones marked red in the brochure.
 */
export const PREMIUM_STALLS = [7, 17, 18, 21, 22, 25, 26, 29, 30, 33, 34, 35, 36, 43, 44, 45];
const PREMIUM = new Set(PREMIUM_STALLS);
function buildAgraStalls(): Stall[] {
  const s = 56; // stall edge in SVG units
  const out: Stall[] = [];
  const add = (number: number, x: number, y: number) =>
    out.push({ number, x, y, w: s, h: s, zone: "day", category: PREMIUM.has(number) ? "corner" : "basic", status: "available" });
  // Top row, left to right: 17 … 7
  for (let i = 0; i < 11; i++) add(17 - i, 150 + i * s, 44);
  // Right column, top to bottom: 6 … 1
  for (let i = 0; i < 6; i++) add(6 - i, 876, 70 + i * s);
  // Left island: 25 24 23 22 over 26 27 28 29
  for (let i = 0; i < 4; i++) { add(25 - i, 290 + i * s, 176); add(26 + i, 290 + i * s, 176 + s); }
  // Right island: 21 20 19 18 over 30 31 32 33
  for (let i = 0; i < 4; i++) { add(21 - i, 580 + i * s, 176); add(30 + i, 580 + i * s, 176 + s); }
  // Lower row: 43 … 36, then 35 and 34
  for (let i = 0; i < 8; i++) add(43 - i, 140 + i * s, 356);
  add(35, 692, 356); add(34, 748, 356);
  // Beside the gaming zone
  add(44, 690, 452); add(45, 690, 452 + s);
  return out.sort((a, b) => a.number - b.number);
}
export const stallLayouts: Record<string, Stall[]> = { evt_agra_2027: buildAgraStalls() };
export const zoneLabels: Record<StallZone, string> = { day: "Day schools", boarding: "Boarding schools & hostels", preschool: "Play schools & preschools", sponsor: "Sponsor zone" };
export const stallStatusLabels: Record<Stall["status"], string> = {
  available: "Available",
  "temporarily-reserved": "Temporarily Reserved",
  "booking-amount-received": "Booking Amount Received",
  "fully-paid": "Fully Paid",
  booked: "Booked",
  blocked: "Blocked",
  "sponsor-reserved": "Sponsor Reserved",
};

export const formatInr = (n: number) => `₹${n.toLocaleString("en-IN")}`;
/** Brochure price line: "₹33,898 + 18% GST". */
export const basePlusGst = (base: number) => `${formatInr(base)} + 18% GST`;
