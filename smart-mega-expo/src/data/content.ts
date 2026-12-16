import type { ImageKey } from "@/lib/types";

export const parentBenefits = [
  { title: "Meet schools face to face", text: "Speak directly with school representatives instead of relying on brochures and websites." },
  { title: "Explore different school types", text: "Day schools, boarding schools, play schools and student hostels in one visit." },
  { title: "Compare educational approaches", text: "Ask each school how it teaches, assesses and supports children." },
  { title: "Understand admission requirements", text: "Learn what each school asks for, and when, for the coming session." },
  { title: "Discover school facilities", text: "See what each campus offers for academics, sport and the arts." },
  { title: "Play Group to Class 12", text: "Options for every stage, from a first preschool to senior secondary." },
  { title: "A free family carnival", text: "Games, rides and activities keep children happy while you explore." },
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

// Source: exhibitor brochure, page 2 ("Why Should Schools Exhibit?").
export const exhibitorBenefits = [
  { title: "Direct parent interaction", text: "Talk to parents face to face, answer their questions on the spot and build trust that an ad can't." },
  { title: "On-the-spot registrations", text: "Take admission enquiries and registration forms at your stall while interest is at its highest." },
  { title: "Verified parent database", text: "After the event you get the list of registered parents: name, phone, area and child's class." },
  { title: "Premium brand visibility", text: "Your school's name on the stall, in the event brochure, in our parent ads and on social media." },
  { title: "The School Passport trail", text: "Parents collect a stamp at each stall, so they walk the whole hall, not just the stalls near the door." },
  { title: "Perfect timing", text: "Most parents choose a school for the new session between January and March. The expo opens that window." },
  { title: "One weekend, one hall", text: "Parents come to you in one hall, ready to compare and register." },
];

// Source: exhibitor brochure, page 2 ("Who Should Exhibit?").
export const whoShouldExhibit = [
  { title: "Day Schools", text: "Agra, Mathura, Firozabad and nearby cities" },
  { title: "Boarding Schools", text: "Jaipur, Noida, Ghaziabad, Meerut, Gwalior and more" },
  { title: "Student Hostels", text: "Safe stays for students studying away from home" },
  { title: "Play Schools & Pre-Schools", text: "Placed right next to the Kids Carnival" },
  { title: "School Product & Service Companies", text: "Books, uniforms, shoes, toys, furniture, education accessories, school software and marketing agencies" },
];

export const sponsorAudiences = [
  "EdTech companies", "Interactive smart board providers", "School furniture brands", "Education publishers",
  "School technology providers", "Uniform suppliers", "Children's learning brands", "Educational service providers", "Family-oriented businesses",
];

// Source: exhibitor brochure, page 3 ("Our Parent Marketing").
export const footfallPlan = [
  "Meta ads to parents in Agra, Mathura and Firozabad", "Free pre-registration: online form and QR code, with WhatsApp reminders", "Free Kids Carnival: games, rides and activities",
  "BTL activities at housing societies, play schools, children's clinics and coaching centres", "Outdoor media at key market locations in Agra", "Print and digital media coverage",
  "Google ads, SEO, WhatsApp, SMS, email and AI voice calls to registered parents",
];

export const carnivalHighlights: { title: string; text: string; image: ImageKey }[] = [
  { title: "Fun games", text: "Carnival games for children of all ages.", image: "carnivalGames" },
  { title: "Rides", text: "Rides that give the whole family a reason to come.", image: "familyFun" },
  { title: "Activities", text: "Hands-on creative corners and activities.", image: "creative" },
  { title: "Free for families", text: "Open 10 AM to 6 PM on both days.", image: "drawing" },
];

export interface Faq { q: string; a: string; group: "parents" | "schools" | "sponsors" | "general" }
export const faqs: Faq[] = [
  { group: "parents", q: "Is entry free for parents?", a: "Yes. Entry to the Agra edition is free for visiting families, and so is the Kids Carnival." },
  { group: "parents", q: "Do I need to register before visiting?", a: "Registering online is recommended. It takes about a minute, and you receive an entry pass that speeds up check-in at the venue." },
  { group: "parents", q: "Which classes does the exhibition cover?", a: "The Agra edition covers admissions for the 2027–28 session from Play Group to Class 12." },
  { group: "parents", q: "What is the Kids Carnival?", a: "A free carnival that runs alongside the exhibition from 10 AM to 6 PM on both days, with games, rides and activities." },
  { group: "parents", q: "How does the School Passport work?", a: "Every parent gets a passport card at entry. Visit school stalls and collect a stamp at each; 5 stamps mean entry into the grand lucky draw on Day 2. The lucky draw is open to parents with a school-going child who collect stamps from at least 5 school stalls. Entering the draw does not guarantee a prize." },
  { group: "parents", q: "Does visiting guarantee admission?", a: "No. The exhibition helps you meet schools and understand their admission process. Admission decisions are made by each school." },
  { group: "schools", q: "Which institutions can participate?", a: "Day schools, boarding schools, student hostels, play schools and pre-schools, and school product and service companies such as books, uniforms, furniture and school software." },
  { group: "schools", q: "How do I book a stall?", a: "Fill the booking form on this website, then pay ₹5,000 as token money. Your stall is held for 7 days once the token is received. Pay the balance within 7 days, or pay in full at booking. Stall numbers are allotted on full payment, first come, first served." },
  { group: "schools", q: "What does a stall cost?", a: "Basic Stall ₹33,898 + 18% GST (total ₹40,000), Premium Stall with two sides open ₹38,136 + 18% GST (total ₹45,000) and Double Stall of 4 m × 2 m ₹67,796 + 18% GST (total ₹80,000). A Customised Stall is priced on request. Every payment must be complete by 15 January 2027." },
  { group: "schools", q: "What is included in a stall?", a: "A 2 m × 2 m Octanorm stall, a fascia name board with your school name, 1 table and 4 chairs, 2 spotlights, 1 power socket, 1 dustbin, and morning tea, lunch and evening tea with cookies for 2 staff on both days, plus access to the shared meeting area. Every school also gets a brochure listing, 2 exhibitor passes and visitor lead data in Excel within 2 working days after the event. Backdrop branding, TV, extra power and fabrication are chargeable extras." },
  { group: "schools", q: "Are payments refundable?", a: "All payments are non-refundable. Payment is by bank transfer or UPI only; cash is not accepted. A GST invoice is provided." },
  { group: "sponsors", q: "How can a brand sponsor the exhibition?", a: "Send a sponsorship enquiry. The organiser will share the available options for the edition you are interested in." },
  { group: "general", q: "Who organises the exhibition?", a: "Smart Vision – Event & Promotions. For the Agra edition you can reach Mohit Sharma on +91 96502 47210." },
];
