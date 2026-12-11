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
  venue: { name: "Holiday Inn Agra", address: "MG Road, Sanjay Place, Agra", mapsQuery: "Holiday Inn Agra MG Road Sanjay Place" },
  admissionSession: "2027–28",
  classes: "Playgroup to Class 12",
  totalStalls: 50,
  familyRegistrationTarget: "2,000+",
  entry: "Free for visiting families",
  schools: [], // No participating schools are confirmed yet. Never seed fictional schools here.
  stallPackages: [
    { id: "basic", name: "Basic Stall", priceInr: 40000, gstNote: "including 18% GST", size: "2 m × 2 m", height: "2.5 m", openSides: "One open front", bookingAmountInr: 20000, balanceInr: 20000 },
    { id: "corner", name: "Corner Stall", priceInr: 45000, gstNote: "including 18% GST", size: "2 m × 2 m", height: "2.5 m", openSides: "Two open sides", bookingAmountInr: 20000, balanceInr: 25000 },
  ],
  stallInclusions: [
    "Octanorm stall", "One table", "Two chairs", "One power point", "One dustbin", "Two exhibitor passes",
    "Lunch and tea for two staff on both days", "Event brochure listing", "Parent advertising and social media promotion",
    "School Passport participation", "Registered parent details, subject to applicable consent",
    "School Excellence Awards nomination", "Principals' Networking Lunch invitation",
  ],
  chargeableExtras: ["Fascia branding", "Backdrop branding", "Stall modifications", "Customised requirements"],
  bookingPolicy: [
    "An initial payment of ₹20,000 confirms your booking.",
    "The final stall position is allocated on full payment.",
    "The balance is due by 20 January 2027.",
    "Payments are non-refundable under the brochure's stated terms.",
    "A stall may be transferred to another school, subject to organiser approval.",
  ],
  balanceDeadlineLabel: "20 January 2027",
  sponsorshipPackages: [], // Managed in admin. Nothing is published until the organiser approves packages.
  schedule: [
    { id: "day1", label: "Day 1", dateLabel: "Saturday, 30 January 2027", theme: "Open & Discover", items: ["Opening ceremony with chief guest", "Principals' panel: Choosing the right school", "Kids' talent show", "Principals' Networking Lunch"] },
    { id: "day2", label: "Day 2", dateLabel: "Sunday, 31 January 2027", theme: "Decide & Celebrate", items: ["Parenting talk", "Boarding school versus day school panel", "Drawing competition finals", "School Excellence Awards", "Grand lucky draw"] },
  ],
  contact: { person: "Mohit Sharma", phoneDisplay: "+91 70171 69216", phoneE164: "+917017169216", whatsapp: "917017169216" },
  gallery: [],
  brochureUrl: undefined,
  floorPlanApproved: false,
  seo: {
    title: "School Admission Expo Agra 2027 | 30–31 January, Holiday Inn Agra",
    description: "Smart Mega School Admission Expo & Kids Carnival, Agra: 30–31 January 2027 at Holiday Inn, MG Road. Meet schools for admissions 2027–28, Playgroup to Class 12. Free family entry.",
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
 * Indicative 50-stall layout for Agra 2027.
 * Corner stalls 16, 20, 21, 26, 30, 31 are as stated for the brochure floor plan.
 * The exact geometry below is a schematic arrangement and must be verified against
 * page 5 of the official brochure before it is described as final.
 */
const CORNERS = new Set([16, 20, 21, 26, 30, 31]);
function buildAgraStalls(): Stall[] {
  const s = 52; // stall edge in SVG units
  const out: Stall[] = [];
  const add = (number: number, x: number, y: number, zone: StallZone) =>
    out.push({ number, x, y, w: s, h: s, zone, category: CORNERS.has(number) ? "corner" : "basic", status: zone === "sponsor" ? "sponsor-reserved" : "available" });
  // Top wall 1–10 (day schools)
  for (let i = 0; i < 10; i++) add(1 + i, 150 + i * (s + 6), 40, "day");
  // Right wall 11–15 (day schools)
  for (let i = 0; i < 5; i++) add(11 + i, 892, 130 + i * (s + 6), "day");
  // Island A: 16–20 top row, 21–25 bottom row (boarding schools & hostels)
  for (let i = 0; i < 5; i++) add(16 + i, 150 + i * s, 170, "boarding");
  for (let i = 0; i < 5; i++) add(21 + i, 150 + i * s, 170 + s, "boarding");
  // Island B: 26–30 top row, 31–35 bottom row (preschools)
  for (let i = 0; i < 5; i++) add(26 + i, 150 + i * s, 350, "preschool");
  for (let i = 0; i < 5; i++) add(31 + i, 150 + i * s, 350 + s, "preschool");
  // Bottom wall 36–45 (day schools)
  for (let i = 0; i < 10; i++) add(36 + i, 270 + i * (s + 6), 548, "day");
  // Left wall 46–50 (sponsor zone)
  for (let i = 0; i < 5; i++) add(46 + i, 40, 130 + i * (s + 6), "sponsor");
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
