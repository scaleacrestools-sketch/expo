import type { Module } from "./auth";

export const MODULES: { id: Module; label: string; blurb: string }[] = [
  { id: "dashboard", label: "Dashboard", blurb: "Key numbers across cities and editions." },
  { id: "cities", label: "Cities", blurb: "Cities on the platform and their launch phase." },
  { id: "events", label: "Events", blurb: "Editions, dates, venues and status." },
  { id: "registrations", label: "Parent Registrations", blurb: "Families registered for each edition, with consent choices." },
  { id: "exhibitors", label: "Exhibitor CRM", blurb: "School enquiries and their booking pipeline." },
  { id: "schools", label: "Participating Schools", blurb: "Confirmed schools published on the website." },
  { id: "stalls", label: "Stall Inventory", blurb: "Status of every stall on the floor plan." },
  { id: "bookings", label: "Bookings", blurb: "Stall bookings, amounts and balances." },
  { id: "payments", label: "Payments & Invoices", blurb: "Receipts recorded against bookings." },
  { id: "sponsorship", label: "Sponsorship", blurb: "Sponsor and partner enquiries." },
  { id: "checkin", label: "QR Check-in", blurb: "Entry-desk attendance scanning." },
  { id: "programme", label: "Programme", blurb: "Event schedule shown on the website." },
  { id: "gallery", label: "Gallery", blurb: "Photographs and videos per edition." },
  { id: "communications", label: "Communications", blurb: "WhatsApp and email delivery log." },
  { id: "content", label: "Website Content", blurb: "Where public page content is maintained." },
  { id: "reports", label: "Reports & Exports", blurb: "Downloadable CSV reports." },
  { id: "users", label: "Users & Roles", blurb: "Team members and what each role can access." },
  { id: "settings", label: "Settings", blurb: "Operating mode and integration status." },
];
