import { img, concept } from "@/lib/images";
import type { Service } from "./types";

/**
 * The nine "Event Management Services" on svepindia.com plus the wedding offer from its "360" tiles.
 * Intro sentences are SVEP's own wording; nothing here adds a capability the old site did not state.
 */
const corporateCapabilities = [
  { title: "Strategic event design", text: "Tailored event concepts and detailed planning that align with your business goals, ensuring a focused and impactful corporate gathering." },
  { title: "Venue selection & management", text: "Expert assistance in choosing and managing the right venue for your event's size, style and requirements, including all logistical arrangements." },
  { title: "Speaker & content coordination", text: "Management of keynote speakers, presentations and panel discussions to strengthen the educational and inspirational value of your event." },
  { title: "Audiovisual & technology", text: "AV equipment and technology support for seamless presentations, live streaming and interactive experiences." },
  { title: "On-site event execution", text: "Dedicated on-site coordination for every aspect of the event, handling operations and issues promptly for a flawless experience." },
];

const endToEnd = [
  { title: "Venue selection & hotel booking" },
  { title: "Hospitality" },
  { title: "Décor recommendations" },
  { title: "Catering" },
  { title: "Celebrity management" },
  { title: "Entertainment" },
];

export const services: Service[] = [
  {
    slug: "corporate-event-management",
    title: "Corporate Event Management",
    short: "Full-spectrum corporate events, customised to your requirements.",
    intro: "Smart Vision Event & Promotions is your all-in-one solution for corporate event management. We provide full-spectrum event services and innovative solutions, customised to fit your requirements.",
    body: [
      "From grand corporate galas to partner meets, award nights and product launches, our planners take the brief from concept to the last guest leaving the venue.",
      "Every corporate event is planned around your business goals, then delivered by a team that stays on site from set-up to close.",
    ],
    capabilities: corporateCapabilities,
    image: concept("corporate-conference", "Concept visual: a corporate conference in a hotel ballroom with a wide LED stage and seated guests"),
    related: ["seminars-and-conferences", "mice", "brand-promotion"],
    projects: ["busy-partner-connect-2020", "fmc-surge-conference", "mp-products-ceremony"],
    enquiryType: "Corporate event",
  },
  {
    slug: "seminars-and-conferences",
    title: "Seminars & Conferences",
    short: "Seminars and conferences built around diverse business needs.",
    intro: "We are a leading event management company in India organising seminars and conferences. Our commitment is to cater to diverse business needs and achieve results that align with your expectations.",
    body: [
      "Stage, screens, sound, speakers and seating: we coordinate the programme and the production so the content lands with the room.",
    ],
    capabilities: corporateCapabilities.slice(1, 5),
    image: img("enhanced/fmc-surge-stage", "The FMC Surge conference stage with large LED screens and a presenter, viewed from the audience"),
    related: ["corporate-event-management", "mice", "virtual-shows"],
    projects: ["fmc-surge-conference", "busy-partner-connect-2020"],
    enquiryType: "Seminar or conference",
  },
  {
    slug: "mice",
    title: "MICE",
    short: "Meetings, incentives, conferences and exhibitions.",
    intro: "Smart Vision Event & Promotions is one of India's most sought-after event management companies for organising Meetings, Incentives, Conferences & Exhibitions (MICE).",
    body: [
      "We bring venue, travel, hospitality and programme together under one team, so delegates experience a single, well-run event.",
    ],
    capabilities: [{ title: "Meetings" }, { title: "Incentives" }, { title: "Conferences" }, { title: "Exhibitions" }, ...endToEnd.slice(0, 2)],
    image: img("gallery/busy-partner-connect-group", "A large group of partners in matching shirts posing in front of a conference stage"),
    related: ["seminars-and-conferences", "exhibition-management", "corporate-event-management"],
    projects: ["busy-partner-connect-2020"],
    enquiryType: "MICE",
  },
  {
    slug: "exhibition-management",
    title: "Exhibition Management",
    short: "Exhibitions that engage your target audience.",
    intro: "Make your exhibitions appealing and highly engaging platforms for your target audience with Smart Vision. Let us boost your business smartly and efficiently with our expertise.",
    body: [
      "We organise our own exhibitions as well as managing them for clients: Smart Franchise Expo in Noida, and the Smart Mega School Admission Expo & Kids Carnival, which opens in Agra in January 2027.",
    ],
    capabilities: [{ title: "Exhibition concept & floor planning" }, { title: "Exhibitor and stall bookings" }, { title: "Visitor promotion" }, { title: "Venue & on-site operations" }],
    image: concept("exhibition", "Concept visual: business visitors among modern exhibition booths in a large hall"),
    related: ["mice", "brand-promotion", "corporate-event-management"],
    projects: ["smart-franchise-expo-noida-2024"],
    enquiryType: "Exhibition",
  },
  {
    slug: "brand-promotion",
    title: "Brand Promotion",
    short: "Experienced professionals for brand promotion.",
    intro: "Looking for a smart event management company for your brand promotion needs? Smart Vision is the right choice to fulfil them efficiently, with experienced professionals to deliver.",
    body: [
      "Launches, activations and ceremonies that put your brand in front of the people who matter, with the stage, talent and hospitality handled for you.",
    ],
    capabilities: [{ title: "Product launches" }, { title: "Brand activations" }, { title: "Theme events" }, { title: "Stage & talent" }],
    image: concept("event-entrance", "Concept visual: guests walking through an illuminated LED brand-experience entrance"),
    related: ["corporate-event-management", "bollywood-artists-and-entertainment", "exhibition-management"],
    projects: ["mp-products-ceremony"],
    enquiryType: "Brand promotion",
  },
  {
    slug: "bollywood-artists-and-entertainment",
    title: "Bollywood Artists & Entertainment",
    short: "Celebrity, artist and live entertainment for private and corporate events.",
    intro: "Smart Vision is a well-reputed event management company for planning events involving Bollywood artists. We have numerous celebrities ready to collaborate for private events.",
    body: [
      "Live shows, star nights, musical concerts, ghazal nights and celebrity appearances: we manage the artist, the stage and the audience experience.",
    ],
    capabilities: [{ title: "Bollywood artists & singers" }, { title: "Celebrity management" }, { title: "Artist management" }, { title: "Live shows & star nights" }, { title: "Musical concerts" }],
    image: img("gallery/venue-stage-setup", "A concert stage with coloured lighting and rows of empty seats before a show"),
    related: ["fashion-shows", "weddings-and-celebrations", "brand-promotion"],
    projects: [],
    enquiryType: "Artist or entertainment",
  },
  {
    slug: "fashion-shows",
    title: "Fashion Shows",
    short: "Fashion shows glammed up beyond expectations.",
    intro: "We have an incredible team of experienced and young talent who can glam up fashion shows beyond expectations. Connect with us if you are looking for the right professionals to organise a fashion show.",
    body: [],
    capabilities: [{ title: "Show production" }, { title: "Talent" }, { title: "Stage, light & sound" }, { title: "Guest hospitality" }],
    image: img("gallery/smart-vision-team-awards", "The Smart Vision team in black uniforms with an award plaque"),
    related: ["bollywood-artists-and-entertainment", "brand-promotion"],
    projects: [],
    enquiryType: "Fashion show",
  },
  {
    slug: "virtual-shows",
    title: "Virtual Shows",
    short: "On-demand solutions that strengthen brand presence.",
    intro: "We provide on-demand marketing solutions to help companies optimise their brand presence and strategy, combining expert guidance, innovative tools and execution to drive business growth.",
    body: [],
    capabilities: [{ title: "Live streaming" }, { title: "Interactive experiences" }, { title: "Audiovisual & technology support" }],
    image: img("gallery/audience-seminar", "Delegates seated at round tables during a business programme"),
    related: ["seminars-and-conferences", "corporate-event-management"],
    projects: [],
    enquiryType: "Virtual show",
  },
  {
    slug: "government-projects",
    title: "Government Projects",
    short: "Consistent delivery for government programmes.",
    intro: "We have the experience and professional expertise to handle government projects. Our consistency in delivering event management services has made us a trusted choice for such needs.",
    body: [],
    capabilities: [{ title: "Training camps & programmes" }, { title: "Ceremonies" }, { title: "Venue & logistics" }, { title: "On-site execution" }],
    image: img("gallery/district-training-camp", "A district-level training programme in a large hall with a projected presentation"),
    related: ["seminars-and-conferences", "corporate-event-management"],
    projects: [],
    enquiryType: "Government project",
  },
  {
    slug: "weddings-and-celebrations",
    title: "Weddings & Celebrations",
    short: "Destination and luxury weddings, and personal celebrations.",
    intro: "Smart Vision crafts timeless and elegant weddings and events at stunning venues. From venue selection, hotel booking and hospitality to décor, catering and entertainment, we handle everything that makes your event memorable.",
    body: [
      "Destination weddings, luxury weddings, theme parties and birthdays: we conceive, arrange, execute and style the arrangements so your event turns out the way you imagined it.",
    ],
    capabilities: [{ title: "Wedding planning" }, { title: "Destination weddings" }, { title: "Luxury weddings" }, { title: "Wedding photography" }, ...endToEnd],
    image: img("services/wedding-mandap", "A floral wedding mandap of white and peach flowers under an open sky"),
    related: ["bollywood-artists-and-entertainment", "corporate-event-management"],
    projects: [],
    enquiryType: "Wedding or celebration",
  },
];

export const getService = (slug: string) => services.find((s) => s.slug === slug);
export const enquiryTypes = [...services.map((s) => s.enquiryType), "Exhibitor or stall booking", "Sponsorship", "Something else"];
