import { img } from "@/lib/images";
import type { EventItem } from "./types";

const SCHOOL_EXPO = "https://schoolexpo.svepindia.com";

/** Events organised by Smart Vision. Upcoming and past are worked out from the dates, never set by hand. */
export const events: EventItem[] = [
  {
    slug: "smart-mega-school-admission-expo-agra-2027",
    name: "Smart Mega School Admission Expo & Kids Carnival",
    category: "Exhibition",
    city: "Agra",
    venue: "Holiday Inn Agra",
    address: "MG Road (near Hari Parwat Crossing), Agra, Uttar Pradesh",
    start: "2027-01-30T10:00:00+05:30",
    end: "2027-01-31T18:00:00+05:30",
    dateLabel: "30–31 January 2027",
    timeLabel: "Saturday & Sunday, 10 AM – 6 PM",
    summary: "A school admission exhibition and family carnival: parents meet schools for admissions 2027–28, Playgroup to Class 12. Entry is free for visiting families.",
    details: [
      "Schools exhibit across 50 stalls in four zones: day schools, boarding schools and hostels, play schools and preschools, and a sponsor zone.",
      "Families register online for free entry. Schools book stalls, and brands can enquire about sponsorship, on the event website.",
    ],
    highlights: [
      { title: "Day 1 · Saturday 30 January — Open & Discover", items: ["Opening ceremony with chief guest", "Principals' panel: choosing the right school", "Kids' talent show", "Principals' Networking Lunch"] },
      { title: "Day 2 · Sunday 31 January — Decide & Celebrate", items: ["Parenting talk", "Boarding school versus day school panel", "Drawing competition finals", "School Excellence Awards", "Grand lucky draw"] },
    ],
    website: SCHOOL_EXPO,
    actions: [
      { label: "Visitor Registration", href: `${SCHOOL_EXPO}/events/agra/2027/register`, kind: "registration" },
      { label: "Book Your Stall", href: `${SCHOOL_EXPO}/events/agra/2027/book-stall`, kind: "stall" },
      { label: "Sponsorship Enquiry", href: `${SCHOOL_EXPO}/sponsorship`, kind: "sponsorship" },
      { label: "Explore Event", href: `${SCHOOL_EXPO}/events/agra/2027`, kind: "website" },
    ],
  },
  {
    slug: "smart-franchise-expo-noida-2024",
    name: "Smart Franchise Expo",
    category: "Exhibition",
    city: "Noida",
    year: 2024,
    dateLabel: "2024",
    summary: "Smart Vision's franchise exhibition, bringing franchise brands and investors together under one roof. Exhibit · Connect · Grow.",
    details: ["The 2024 show was promoted for Noida with stall bookings open to franchise brands."],
    image: img("events/smart-franchise-expo-noida-2024", "Smart Franchise Expo Noida 2024 announcement banner"),
    website: "http://expo.svepindia.com/",
    actions: [{ label: "Visit the expo website", href: "http://expo.svepindia.com/", kind: "website" }],
  },
];

const endOf = (e: EventItem) => (e.end ? new Date(e.end) : e.start ? new Date(e.start) : new Date(`${e.year}-12-31T23:59:59+05:30`));
export const isUpcoming = (e: EventItem, now = new Date()) => endOf(e) >= now;
export const upcomingEvents = (now = new Date()) => events.filter((e) => isUpcoming(e, now)).sort((a, b) => +endOf(a) - +endOf(b));
export const pastEvents = (now = new Date()) => events.filter((e) => !isUpcoming(e, now)).sort((a, b) => +endOf(b) - +endOf(a));
export const getEvent = (slug: string) => events.find((e) => e.slug === slug);
