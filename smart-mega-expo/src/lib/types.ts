export type EventStatus =
  | "planned"
  | "coming-soon"
  | "registration-open"
  | "booking-open"
  | "live"
  | "completed"
  | "cancelled"
  | "postponed";

export type RegistrationStatus = "not-open" | "open" | "closed";

export type CityPhase = 1 | 2 | 3;

export interface City {
  id: string;
  slug: string;
  name: string;
  state: string;
  phase: CityPhase;
  /** Public label shown on city cards. Never implies a confirmed date. */
  statusLabel: string;
  blurb: string;
  image: ImageKey;
}

export type StallCategory = "basic" | "corner";
export type StallZone = "day" | "boarding" | "preschool" | "sponsor";
export type StallStatus =
  | "available"
  | "temporarily-reserved"
  | "booking-amount-received"
  | "fully-paid"
  | "booked"
  | "blocked"
  | "sponsor-reserved";

export interface StallPackage {
  /** "corner" is the Premium Stall (two sides open). "double" and "custom" are packages without their own floor-plan category. */
  id: StallCategory | "double" | "custom";
  name: string;
  /** Total including GST. null = price on request */
  priceInr: number | null;
  /** Price before 18% GST, as printed in the brochure. */
  basePriceInr: number | null;
  gstNote: string;
  /** Line printed under the price in the brochure, e.g. the pre-GST amount. */
  priceNote: string;
  size: string;
  height: string;
  openSides: string;
  limited?: boolean;
  bookingAmountInr: number | null;
  balanceInr: number | null;
}

export interface Stall {
  number: number;
  category: StallCategory;
  zone: StallZone;
  status: StallStatus;
  /** SVG layout rectangle */
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface ScheduleDay {
  id: string;
  label: string;
  dateLabel: string;
  theme: string;
  items: string[];
  /** Brochure timings for the day: [session, time]. */
  timings?: [string, string][];
}

export interface School {
  id: string;
  eventId: string;
  name: string;
  type: "day" | "boarding" | "preschool" | "hostel";
  location: string;
  board: string;
  classes: string;
  description: string;
  stallNumber?: number;
  website?: string;
  logo?: string;
}

export interface SponsorshipPackage {
  id: string;
  name: string;
  priceInr?: number;
  benefits: string[];
}

export interface EventEdition {
  id: string;
  citySlug: string;
  edition: string; // URL segment, e.g. "2027"
  year: number;
  name: string;
  status: EventStatus;
  registrationStatus: RegistrationStatus;
  /** ISO with offset — used for countdown and structured data */
  startsAt: string;
  endsAt: string;
  dateLabel: string;
  daysLabel: string;
  timingLabel: string;
  venue: { name: string; address: string; mapsQuery: string };
  admissionSession: string;
  classes: string;
  totalStalls: number;
  familyRegistrationTarget: string;
  entry: string;
  schools: School[];
  stallPackages: StallPackage[];
  stallInclusions: string[];
  chargeableExtras: string[];
  bookingPolicy: string[];
  /** Included for every exhibiting school, beyond the stall itself. */
  schoolInclusions: string[];
  tokenAmountInr: number;
  balanceDeadlineLabel: string;
  sponsorshipPackages: SponsorshipPackage[];
  schedule: ScheduleDay[];
  contact: { person: string; phoneDisplay: string; phoneE164: string; whatsapp: string };
  gallery: { src: string; alt: string }[];
  /** Set when the organiser supplies the official PDF in /public/downloads */
  brochureUrl?: string;
  floorPlanApproved: boolean;
  seo: { title: string; description: string };
}

export type ImageKey =
  | "heroHall" | "heroConsult" | "heroCarnival" | "familyAisle" | "hero" | "agraHero" | "counselling" | "exhibitorStall" | "daySchool" | "boardingSchool"
  | "preschool" | "hostel" | "carnivalGames" | "drawing" | "creative" | "talentShow"
  | "familyFun" | "networking" | "awards" | "sponsorship"
  | "cityAgra" | "cityDelhi" | "cityGurugram" | "cityGhaziabad" | "cityLucknow" | "cityAhmedabad";
