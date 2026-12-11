import type { ImageKey } from "@/lib/types";

export const parentBenefits = [
  { title: "Meet schools face to face", text: "Speak directly with school representatives instead of relying on brochures and websites." },
  { title: "Explore different school types", text: "Day schools, boarding schools, preschools and student hostels in one visit." },
  { title: "Compare educational approaches", text: "Ask each school how it teaches, assesses and supports children." },
  { title: "Understand admission requirements", text: "Learn what each school asks for, and when, for the coming session." },
  { title: "Discover school facilities", text: "See what each campus offers for academics, sport and the arts." },
  { title: "Playgroup to Class 12", text: "Options for every stage, from a first preschool to senior secondary." },
  { title: "A free family carnival", text: "Games, activities and shows keep children happy while you explore." },
];

export const schoolCategories: { slug: string; title: string; text: string; image: ImageKey }[] = [
  { slug: "day", title: "Day Schools", text: "Schools close to home, with the routines of family life intact.", image: "daySchool" },
  { slug: "boarding", title: "Boarding Schools", text: "Residential campuses where learning continues beyond the classroom.", image: "boardingSchool" },
  { slug: "preschool", title: "Play Schools & Preschools", text: "A gentle first step into learning for the early years.", image: "preschool" },
  { slug: "hostel", title: "Student Hostels", text: "Safe, supervised accommodation for students studying away from home.", image: "hostel" },
];

export const boards = [
  { code: "CBSE", name: "Central Board of Secondary Education", text: "A national board followed by a large number of schools across India, with a common curriculum and Class 10 and 12 board examinations." },
  { code: "CISCE", name: "ICSE & ISC", text: "The Council for the Indian School Certificate Examinations conducts ICSE (Class 10) and ISC (Class 12), with a broad, English-medium curriculum." },
  { code: "IB", name: "International Baccalaureate", text: "An international framework with programmes for primary, middle and diploma years, built around inquiry and independent study." },
  { code: "Cambridge", name: "Cambridge International", text: "An international pathway leading to qualifications such as Cambridge IGCSE and AS & A Levels." },
  { code: "State", name: "State Boards", text: "Boards run by individual states, with a curriculum and examinations set at state level, often with regional-language options." },
];

export const exhibitorBenefits = [
  { title: "Face-to-face parent interaction", text: "Meet families who have come specifically to explore admissions." },
  { title: "Admission enquiries", text: "Collect enquiries at your stall across both days." },
  { title: "On-the-spot registrations", text: "Take registrations for your own admission process at the stall." },
  { title: "School brand visibility", text: "Be seen in the event brochure listing and parent-facing promotion." },
  { title: "Registered parent database", text: "Receive registered parent details, shared only where parents have consented." },
  { title: "Networking opportunities", text: "Join the Principals' Networking Lunch with school leaders." },
  { title: "Awards nomination", text: "Participating schools can be nominated for the School Excellence Awards." },
];

export const sponsorAudiences = [
  "EdTech companies", "Interactive smart board providers", "School furniture brands", "Education publishers",
  "School technology providers", "Uniform suppliers", "Children's learning brands", "Educational service providers", "Family-oriented businesses",
];

export const footfallPlan = [
  "Facebook and Instagram campaigns", "Online parent registrations", "WhatsApp reminders", "Free Kids Carnival",
  "Posters across Agra", "Outdoor hoardings", "Local Hindi newspapers",
];

export const carnivalHighlights: { title: string; text: string; image: ImageKey }[] = [
  { title: "Fun games", text: "Classic carnival games for children of all ages.", image: "carnivalGames" },
  { title: "Talent shows", text: "A stage for young performers on Day 1.", image: "talentShow" },
  { title: "Drawing competitions", text: "With the finals held on Day 2.", image: "drawing" },
  { title: "Rides and activities", text: "Hands-on creative corners and activities.", image: "creative" },
];

export interface Faq { q: string; a: string; group: "parents" | "schools" | "sponsors" | "general" }
export const faqs: Faq[] = [
  { group: "parents", q: "Is entry free for parents?", a: "Yes. Entry to the Agra edition is free for visiting families, and so is the Kids Carnival." },
  { group: "parents", q: "Do I need to register before visiting?", a: "Registering online is recommended. It takes about a minute, and you receive an entry pass that speeds up check-in at the venue." },
  { group: "parents", q: "Which classes does the exhibition cover?", a: "The Agra edition covers admissions for the 2027–28 session from Playgroup to Class 12." },
  { group: "parents", q: "What is the Kids Carnival?", a: "A free carnival that runs alongside the exhibition from 10 AM to 6 PM on both days, with games, activities, a talent show and a drawing competition." },
  { group: "parents", q: "How does the School Passport work?", a: "You receive a School Passport at registration. Visit school stalls to collect stamps; five stamps enter you into the grand lucky draw on Day 2. Entering the draw does not guarantee a prize." },
  { group: "parents", q: "Does visiting guarantee admission?", a: "No. The exhibition helps you meet schools and understand their admission process. Admission decisions are made by each school." },
  { group: "schools", q: "Which institutions can participate?", a: "Day schools, boarding schools, play schools and preschools, and student hostels. Education brands can take part as sponsors." },
  { group: "schools", q: "How do I book a stall?", a: "Send an exhibitor enquiry or call the organiser. An initial payment of ₹20,000 confirms the booking; the final stall position is allocated on full payment." },
  { group: "schools", q: "What does a stall cost?", a: "For the Agra edition a Basic Stall is ₹40,000 and a Corner Stall is ₹45,000, both including 18% GST. The balance is due by 20 January 2027." },
  { group: "schools", q: "What is included in a stall?", a: "An Octanorm stall (2 m × 2 m, 2.5 m high), one table, two chairs, one power point, one dustbin, two exhibitor passes, and lunch and tea for two staff on both days. Fascia and backdrop branding are chargeable extras." },
  { group: "schools", q: "Are payments refundable?", a: "Under the brochure's stated terms, payments are non-refundable. A stall may be transferred to another school with the organiser's approval." },
  { group: "sponsors", q: "How can a brand sponsor the exhibition?", a: "Send a sponsorship enquiry. The organiser will share the available options for the edition you are interested in." },
  { group: "general", q: "Which cities are next?", a: "Agra is the first edition. Delhi, Gurugram and Ghaziabad are planned next, followed by Lucknow, Ahmedabad and other cities. Dates and venues will be announced only once confirmed." },
  { group: "general", q: "Who organises the exhibition?", a: "Smart Vision – Event & Promotions. For the Agra edition you can reach Mohit Sharma on +91 70171 69216." },
];
