/** All demonstration data used across product interfaces. Clearly labeled as demo data in the UI. */

export const buyer = {
  name: "Rohan Mehta",
  initials: "RM",
  phone: "+91 98••• ••412",
  project: "Skyline Residences",
  source: "Meta Ads",
  profile: {
    configuration: "3 BHK",
    budget: "₹2 Crore",
    location: "North Bengaluru",
    purpose: "Self-use",
    timeline: "6 Months",
    siteVisit: "Interested",
    category: "Qualified",
  },
};

export const qualificationFields = [
  { key: "configuration", label: "Configuration", value: "3 BHK" },
  { key: "budget", label: "Budget", value: "₹2 Crore" },
  { key: "location", label: "Location", value: "North Bengaluru" },
  { key: "purpose", label: "Purpose", value: "Self-use" },
  { key: "timeline", label: "Timeline", value: "6 Months" },
];

export const metrics = [
  { label: "Total Calls", value: 2480, display: "2,480", delta: "+12.4%" },
  { label: "Connect Rate", value: 68, display: "68%", delta: "+3.1 pts" },
  { label: "Qualified Leads", value: 846, display: "846", delta: "+9.8%" },
  { label: "Site Visits", value: 124, display: "124", delta: "+14.2%" },
];

export const campaignTable = [
  { campaign: "Premium Apartments", leads: 250, connected: 180, qualified: 72, visits: 24 },
  { campaign: "Luxury Residences", leads: 180, connected: 126, qualified: 54, visits: 18 },
  { campaign: "Residential Plots", leads: 320, connected: 224, qualified: 96, visits: 32 },
];

export const leadRows = [
  { name: "Rohan Mehta", project: "Skyline Residences", config: "3 BHK", budget: "₹2.0 Cr", status: "Qualified", score: 92, visit: "Sat, 11:00 AM" },
  { name: "Ananya Iyer", project: "Lakeview Enclave", config: "2 BHK", budget: "₹1.2 Cr", status: "Contacted", score: 71, visit: "—" },
  { name: "Vikas Rao", project: "Skyline Residences", config: "4 BHK", budget: "₹3.4 Cr", status: "Visit Booked", score: 88, visit: "Sun, 4:00 PM" },
  { name: "Priya Nair", project: "Green Meadows Plots", config: "Plot", budget: "₹80 L", status: "New", score: 44, visit: "—" },
  { name: "Arjun Desai", project: "Lakeview Enclave", config: "3 BHK", budget: "₹1.8 Cr", status: "Qualified", score: 84, visit: "—" },
  { name: "Sneha Kulkarni", project: "Skyline Residences", config: "3 BHK", budget: "₹2.1 Cr", status: "Callback", score: 63, visit: "—" },
];

export const callSeries = [
  { day: "Mon", calls: 310, connected: 214 },
  { day: "Tue", calls: 356, connected: 243 },
  { day: "Wed", calls: 402, connected: 268 },
  { day: "Thu", calls: 371, connected: 251 },
  { day: "Fri", calls: 388, connected: 270 },
  { day: "Sat", calls: 412, connected: 289 },
  { day: "Sun", calls: 241, connected: 162 },
];

export const activity = [
  { t: "09:41", text: "AI call completed · Rohan Mehta", tag: "Qualified" },
  { t: "09:43", text: "WhatsApp brochure sent · Skyline Residences", tag: "Sent" },
  { t: "09:44", text: "Site visit booked · Sat 11:00 AM", tag: "Booked" },
  { t: "09:45", text: "Lead assigned · Karan S. (Sales)", tag: "Assigned" },
  { t: "10:02", text: "Callback scheduled · Sneha Kulkarni", tag: "Callback" },
];

export const slots = [
  { day: "Fri", date: "12", times: ["10:00 AM", "2:30 PM"] },
  { day: "Sat", date: "13", times: ["11:00 AM", "4:00 PM"] },
  { day: "Sun", date: "14", times: ["10:30 AM", "12:00 PM"] },
];

export const funnelDemo = {
  traditional: [100, 52, 21, 8],
  ai: [100, 78, 41, 19],
  labels: ["New Leads", "Contacted Leads", "Qualified Buyers", "Site Visits Booked"],
};

export type TranscriptLine = { speaker: "ai" | "buyer"; text: string; start: number; end: number };

export type Conversation = {
  key: string;
  label: string;
  outcome: string;
  duration: number;
  lines: TranscriptLine[];
  /** language -> file name under /assets/audio */
  audio: Record<string, string>;
};

export const conversations: Conversation[] = [
  {
    key: "qualification",
    label: "Lead Qualification",
    outcome: "Budget and configuration captured.",
    duration: 16,
    lines: [
      { speaker: "ai", text: "Which property configuration are you looking for?", start: 0, end: 3.4 },
      { speaker: "buyer", text: "I am looking for a 3 BHK apartment.", start: 4, end: 7 },
      { speaker: "ai", text: "What is your preferred budget range?", start: 7.8, end: 10.6 },
      { speaker: "buyer", text: "Around ₹2 crore.", start: 11.4, end: 13.4 },
    ],
    audio: { English: "qualification-en.mp3", Hindi: "qualification-hi.mp3", Hinglish: "qualification-hinglish.mp3" },
  },
  {
    key: "site-visit",
    label: "Site Visit Booking",
    outcome: "Site visit requested.",
    duration: 16,
    lines: [
      { speaker: "ai", text: "Would you like to schedule a property visit?", start: 0, end: 3.2 },
      { speaker: "buyer", text: "Yes, this Saturday.", start: 3.9, end: 5.8 },
      { speaker: "ai", text: "Would 11 AM work for you?", start: 6.6, end: 8.8 },
      { speaker: "buyer", text: "Yes, that works.", start: 9.6, end: 11.2 },
    ],
    audio: { English: "site-visit-en.mp3", Hindi: "site-visit-hi.mp3", Hinglish: "site-visit-hinglish.mp3" },
  },
  {
    key: "reactivation",
    label: "Database Reactivation",
    outcome: "Buyer re-engaged and brochure requested.",
    duration: 18,
    lines: [
      { speaker: "ai", text: "Are you still exploring property options?", start: 0, end: 3 },
      { speaker: "buyer", text: "Yes, please share the project details.", start: 3.8, end: 6.6 },
      { speaker: "ai", text: "I can arrange to send the brochure on WhatsApp.", start: 7.4, end: 10.6 },
      { speaker: "buyer", text: "Sure, thank you.", start: 11.4, end: 13 },
    ],
    audio: { English: "reactivation-en.mp3", Hindi: "reactivation-hi.mp3", Hinglish: "reactivation-hinglish.mp3" },
  },
  {
    key: "follow-up",
    label: "Instant Follow-up",
    outcome: "New enquiry contacted.",
    duration: 20,
    lines: [
      { speaker: "ai", text: "I am contacting you regarding your recent property enquiry. Is now a convenient time to speak?", start: 0, end: 6 },
      { speaker: "buyer", text: "Yes, I would like to know the starting price.", start: 6.8, end: 10 },
      { speaker: "ai", text: "I can check the approved project details and arrange further information.", start: 10.8, end: 15.4 },
    ],
    audio: { English: "follow-up-en.mp3", Hindi: "follow-up-hi.mp3", Hinglish: "follow-up-hinglish.mp3" },
  },
];

export const languages = ["English", "Hindi", "Hinglish"] as const;
