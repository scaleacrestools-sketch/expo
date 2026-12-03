/**
 * Verified Ellington 86 project information.
 *
 * Every value below was read from SID Realtech's own published materials or the
 * Haryana RERA portal on 2026-12-03. `source` keys point at the entries in asset-manifest.json
 * ("sources"). Do not add configurations, prices, sizes, inventory, amenities
 * or travel times that are not in an official source.
 */

export const SOURCES = {
  projectApi: "https://admin.sidrealtech.com/api/projects/slug/ellington-86",
  projectPage: "https://sidrealtech.com/projects/ellington-86",
  disclaimer: "https://sidrealtech.com/disclaimer",
  contact: "https://sidrealtech.com/contact-us",
  about: "https://sidrealtech.com/about-us",
  rera: "https://haryanarera.gov.in/view_project/searchprojectDetail/4188",
  reraForm: "https://haryanarera.gov.in/view_project/project_preview_open/4188",
} as const;

export const developer = {
  name: "SID Realtech",
  tagline: "Spaces That Speak For Themselves.",
  office: "Samriddhi Commercial Building, Sector-89, Faridabad",
  phoneDisplay: "+91 92179 59590",
  phoneHref: "tel:+919217959590",
  whatsappHref:
    "https://wa.me/919217959590?text=Hi%20SID%20Realtech%2C%20I%20am%20interested%20in%20Ellington%2086.%20Please%20share%20more%20details.",
  email: "sid.homesrealestate@gmail.com",
  website: "https://sidrealtech.com",
  social: {
    instagram: "https://www.instagram.com/sidrealtech/",
    facebook: "https://www.facebook.com/sidrealtech",
    linkedin: "https://www.linkedin.com/company/sid-realtech/",
    youtube: "https://www.youtube.com/@SIDREALTECH",
  },
  legal: {
    privacy: "https://sidrealtech.com/privacy-policy",
    terms: "https://sidrealtech.com/terms-and-conditions",
    disclaimer: "https://sidrealtech.com/disclaimer",
  },
  // Paraphrase-free excerpts from the official About page.
  about: [
    "SID Realtech was created to give premium homebuyers and investors in Delhi NCR a developer they can genuinely trust — one that builds with intention, communicates with honesty, and delivers without shortcuts.",
    "Its founding team brings together legal expertise, business acumen and a precise approach to contracts, documentation and buyer protection.",
  ],
} as const;

export const project = {
  name: "Ellington 86",
  tagline: "A Rare Address of Timeless Luxury.",
  subtitle:
    "A Rare Address of Timeless Luxury, Crafted for Elevated Living in the Heart of Faridabad",
  location: "Sector 86, Faridabad",
  locationFull: "Sector 86, Faridabad, Haryana",
  architecture: "Neo-Classical",
  towers: 1,
  floors: 17,
  residences: 58,
  residencesPerFloor: 4,
  priceFrom: "₹2.31 Cr*",
  construction: "MIVAN",
  clubhouseSqFt: "10,000",
  wellness: "17th-floor wellness sanctuary",
  roadFrontages: "Two premium road frontages (45 m + 24 m)",
  expresswayDistance: "500 m from the Mumbai Expressway",
  possession: "July 2029",
  possessionNote: "Expected possession, subject to construction progress and applicable approvals.",
  description: [
    "Ellington 86 by SID Realtech is a premium residential address conceived for those who have always believed that the finest things in life are never rushed. Situated in Sector 86, Faridabad — near Amolik Chowk and the Mumbai Expressway — it is a single tower of 58 exclusive residences, each designed with meticulous attention to craft, space, and the art of refined living.",
    "A landmark residential tower where Neo-classical architecture, MIVAN construction technology, and thoughtfully curated amenities come together to create a life that speaks for itself.",
  ],
  amenitiesIntro:
    "At Ellington 86, amenities are not an afterthought — they are the experience. From a dedicated 10,000 sq ft clubhouse to a private wellness floor perched at the very top of the tower, every space has been designed to make your everyday feel like an occasion.",
  configurations: [
    { type: "3 BHK", carpetArea: "2,200 sq. ft.", carpetAreaLabel: "Carpet area", saleable: "On request" },
    { type: "4 BHK", carpetArea: "3,200 sq. ft.", carpetAreaLabel: "Carpet area", saleable: "On request" },
  ],
  /** Travel times exactly as published by SID Realtech on the project page. */
  locationPoints: [
    {
      title: "Connectivity",
      items: [
        "Mumbai Expressway — 1 min (500 mtrs)",
        "Amolik Chowk — Walking distance",
        "Major Metro Station — 5–7 mins",
        "Faridabad Railway Station — 15 mins",
        "Delhi Border — 20 mins",
      ],
    },
    {
      title: "Hospitals",
      items: ["Amrita Hospital, Accord and Esteemed Hospitals — 5–10 mins", "Nearby multi-speciality facilities — 5–10 mins"],
    },
    {
      title: "Schools",
      items: ["DPS International — 5 mins", "Shiv Nadar School — 5 mins", "Shriram Millennium School — 5 mins", "Manav Rachna — 5–10 mins"],
    },
    {
      title: "Commercial",
      items: ["World Street Faridabad — 5 mins"],
    },
  ],
  mapEmbedUrl:
    "https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d28076.2430235644!2d77.342169!3d28.403249!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x390cdd02214f4257%3A0xdc7d1a99aa1ec817!2sSector%2086%2C%20Faridabad%2C%20Haryana%20121007%2C%20India!5e0!3m2!1sen!2sus!4v1780040164975!5m2!1sen!2sus",
  mapLinkUrl: "https://www.google.com/maps/search/?api=1&query=Sector+86+Faridabad+Haryana",
  /**
   * Read from the Haryana RERA portal on 2026-12-03 (SOURCES.rera, SOURCES.reraForm).
   * The registration is in the promoter's name; the website brand is SID Realtech.
   */
  rera: {
    registered: true,
    number: "HRERA-PKL-FBD-988-2026" as string | null,
    promoter: "Trikaayn Real Estate LLP",
    approvalDate: "29 September 2026",
    registeredName: "ELLINGTON-86",
    registeredAddress: "Village Baselwa, Sector 86, Faridabad",
    completionDate: "18 December 2030",
    towers: 1,
    apartments: 58,
    /** Carpet areas exactly as recorded in Form REP-I Part C (square metres). */
    apartmentTypes: [
      { carpetSqM: "122.33", count: 48 },
      { carpetSqM: "106.63", count: 8 },
      { carpetSqM: "142.65", count: 2 },
    ],
    portalUrl: "https://haryanarera.gov.in/view_project/searchprojectDetail/4188",
    statement:
      "Ellington-86 is registered with the Haryana Real Estate Regulatory Authority, Panchkula, under registration no. HRERA-PKL-FBD-988-2026. Promoter: Trikaayn Real Estate LLP. Details: haryanarera.gov.in.",
  },
  disclaimer:
    "All images and videos are artistic impressions and computer-generated renderings for illustrative purposes only; the actual development may differ. Prices are indicative, exclude applicable taxes and charges, and are subject to change. *Starting price as published by SID Realtech. Information on this page is for general guidance and is not an offer or legal commitment.",
} as const;

/**
 * Feature flags that keep unverified or unapproved functionality off.
 * Flip only after the client supplies assets / approvals.
 */
export const flags = {
  /** The only published plan image is intentionally blurred and is the same file for 3 and 4 BHK. */
  floorPlansAvailable: false,
  /** Per-apartment outlines on the floor plate. Needs the approved floor-plate drawing. */
  unitBoundariesConfirmed: false,
  /** Lead capture stays off until the client approves it and RERA requirements are verified. */
  leadCaptureEnabled: process.env.NEXT_PUBLIC_LEAD_CAPTURE_ENABLED === "true",
  /** Optional endpoint for approved lead capture. Never point at a fictional CRM. */
  leadEndpoint: process.env.NEXT_PUBLIC_LEAD_ENDPOINT ?? "",
} as const;

/** Floor plans supplied by the client go here once floorPlansAvailable is true. */
export const floorPlans: { id: string; title: string; image: string; carpetArea: string }[] = [];

export const DIRECTIONS_URL = "https://www.google.com/maps/dir/?api=1&destination=Sector+86%2C+Faridabad%2C+Haryana";
