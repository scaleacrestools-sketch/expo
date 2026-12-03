export const nav = {
  links: [
    {
      label: "Solutions",
      href: "#voice-ai",
      items: [
        { label: "AI Voice Agents", href: "#voice-ai", desc: "Natural buyer conversations" },
        { label: "Lead Qualification", href: "#intelligence", desc: "Structured buyer profiles" },
        { label: "Site Visit Booking", href: "#how-it-works", desc: "Calendar-aware scheduling" },
        { label: "Database Reactivation", href: "#problem", desc: "Re-engage dormant leads" },
        { label: "WhatsApp Automation", href: "#omnichannel", desc: "Brochures and confirmations" },
      ],
    },
    { label: "How It Works", href: "#how-it-works" },
    {
      label: "Platform",
      href: "#features",
      items: [
        { label: "Product Features", href: "#features", desc: "Everything in one platform" },
        { label: "Performance & Results", href: "#results", desc: "Analytics dashboard" },
        { label: "Mobile CRM", href: "#mobile", desc: "Pipeline on the go" },
        { label: "Compare Solutions", href: "#compare", desc: "AI vs manual vs IVR" },
      ],
    },
    { label: "Integrations", href: "#integrations" },
    {
      label: "For Teams",
      href: "#use-cases",
      items: [
        { label: "Real Estate Developers", href: "#use-cases", desc: "Launches and inventory" },
        { label: "Channel Partners", href: "#use-cases", desc: "Prioritize genuine buyers" },
        { label: "Marketing Agencies", href: "#use-cases", desc: "Ads to qualified leads" },
        { label: "Call Centres", href: "#use-cases", desc: "Scale conversations" },
      ],
    },
  ],
};

export const hero = {
  eyebrow: "AI Voice Agents Built for Real Estate",
  headline: "From property enquiries to qualified buyers.",
  description:
    "Automate sales calls, understand buyer intent and schedule property visits with intelligent AI agents.",
  primaryCta: "Book a Demo",
  secondaryCta: "Watch Product Demo",
  supportCta: "Hear a Sample Call",
  capabilities: ["AI Calling", "Lead Qualification", "Site Visit Booking", "Database Reactivation", "Instant Follow-up"],
};

export const builtFor = {
  heading: "Built for the real estate industry.",
  audiences: ["Real Estate Developers", "Channel Partners", "Property Consultants", "Marketing Agencies", "Sales Teams"],
};

export const problem = {
  eyebrow: "The Problem",
  heading: "Stop letting valuable property enquiries go unanswered.",
  description:
    "Traditional real estate sales teams often struggle to respond quickly to every enquiry, follow up consistently, and manage large lead databases. Intelligent automation helps keep prospects engaged throughout the sales journey.",
  scenarios: [
    { title: "Late-Night Enquiries", body: "Property enquiries arriving outside normal office hours can remain unattended." },
    { title: "Delayed Follow-ups", body: "Delayed responses can cause interested buyers to lose interest or explore competing properties." },
    { title: "Unused Databases", body: "Previously acquired leads often remain in spreadsheets or CRMs without consistent engagement." },
  ],
};

export const funnel = {
  eyebrow: "Lead to Site Visit",
  heading: "Keep every property enquiry moving forward.",
  description:
    "Guide incoming enquiries through contact, qualification, and site visit scheduling using an automated sales workflow.",
  stages: ["New Leads", "Contacted Leads", "Qualified Buyers", "Site Visits Booked"],
};

export const results = {
  eyebrow: "Performance & Results",
  heading: "Understand your sales performance at every stage.",
  description:
    "Track calling activity, buyer qualification, site visit bookings, and campaign outcomes from one centralized dashboard.",
  screens: ["Overview", "Lead Management", "Campaigns", "Call Intelligence", "Site Visits"],
};

export const howItWorks = {
  eyebrow: "How It Works",
  heading: "From lead import to site visit in five simple steps.",
  steps: [
    {
      n: "01",
      title: "Import Leads & Connect Sources",
      body: "CSV upload, manual entry, Meta Ads, Google Ads, CRM, property portals, website forms, APIs and webhooks.",
    },
    {
      n: "02",
      title: "Configure Your Campaign",
      body: "Set up project details, pricing, inventory, qualifying questions, AI agent instructions and sales rules.",
    },
    {
      n: "03",
      title: "Launch AI Conversations",
      body: "AI agents contact eligible buyers, handle property-related questions and understand customer requirements.",
    },
    {
      n: "04",
      title: "Qualify & Score Buyers",
      body: "Capture budget, location, configuration, purchase timeline, intent, objections, callback preferences and site visit interest.",
    },
    {
      n: "05",
      title: "Schedule Visits & Assign Leads",
      body: "Schedule available site visits, send confirmations, update CRM records, notify sales teams and initiate configured follow-up actions.",
    },
  ],
};

export const voiceAI = {
  eyebrow: "Voice AI",
  heading: "AI conversations built around real property buyers.",
  description:
    "Create intelligent voice agents that understand property requirements, handle buyer objections and communicate using a configurable brand tone.",
};

export const omnichannel = {
  eyebrow: "Omnichannel Automation",
  heading: "One conversation. Multiple channels. A connected sales journey.",
  description:
    "Keep property buyers engaged through coordinated voice calls, WhatsApp, email, SMS, CRM updates and site visit reminders.",
  nodes: ["AI Calling", "WhatsApp", "Email", "SMS", "CRM", "Site Visit Calendar", "Sales Team"],
};

export const features = {
  eyebrow: "Platform Features",
  heading: "Everything your real estate sales team needs to automate smarter.",
  items: [
    { key: "calling", title: "Instant AI Calling", body: "Automatically connect with new property enquiries." },
    { key: "qualification", title: "Lead Qualification", body: "Capture budget, preferences and purchase intent." },
    { key: "whatsapp", title: "WhatsApp Automation", body: "Share brochures, confirmations and follow-ups." },
    { key: "multilingual", title: "Multilingual AI", body: "Hindi, English, Hinglish and configurable regional language support." },
    { key: "scheduling", title: "Site Visit Scheduling", body: "Book appointments and notify sales teams." },
    { key: "reactivation", title: "Database Reactivation", body: "Reconnect with eligible previously unworked leads." },
    { key: "always-on", title: "24/7 Automation", body: "Handle incoming enquiries and schedule outreach according to configured calling hours and communication permissions." },
    { key: "crm", title: "CRM Integration", body: "Synchronize leads, activities and outcomes." },
    { key: "scoring", title: "Lead Scoring", body: "Identify and prioritize high-intent buyers." },
    { key: "intelligence", title: "Call Intelligence", body: "Access conversation summaries and call insights." },
  ],
};

export const useCases = {
  eyebrow: "Use Cases",
  heading: "Built for every side of real estate sales.",
  tabs: [
    {
      key: "developers",
      label: "Real Estate Developers",
      body: "Manage project launches and convert incoming property enquiries into site visits.",
      items: [
        "New project launches", "Fresh lead qualification", "Inventory promotion", "Unsold unit campaigns", "Site visit scheduling",
        "Old database reactivation", "Events and open-house drives", "Post-visit follow-ups", "Payment reminders", "Channel partner engagement",
      ],
    },
    {
      key: "partners",
      label: "Channel Partners & Brokerages",
      body: "Help property consultants prioritize genuine buyers.",
      items: ["Buyer qualification", "Multiple project campaigns", "Callback scheduling", "Old lead reactivation", "Site visit coordination"],
    },
    {
      key: "agencies",
      label: "Marketing Agencies",
      body: "Connect advertising campaigns with automated sales qualification.",
      items: ["Meta and Google lead integration", "Client-wise campaigns", "Lead quality tracking", "Instant follow-up", "Performance reporting"],
    },
    {
      key: "callcentres",
      label: "Call Centres",
      body: "Automate repetitive sales conversations and route interested buyers.",
      items: ["Bulk calling campaigns", "Call outcome tracking", "Multilingual outreach", "Automated callbacks", "Human agent handoff"],
    },
  ],
};

export const intelligence = {
  eyebrow: "Real Estate Intelligence",
  heading: "Understand what every property buyer needs.",
  description:
    "Capture the information that matters most to real estate sales teams through intelligent, structured buyer conversations.",
  questions: [
    "Self-use or investment?",
    "Preferred location?",
    "Required configuration?",
    "What is your budget?",
    "Purchase timeline?",
    "Ready or under construction?",
    "Visited other properties?",
    "Interested in a site visit?",
    "Other decision-makers?",
    "Working with another broker?",
  ],
};

export const integrationsCopy = {
  eyebrow: "Integrations",
  heading: "Connect with the tools you already use.",
  description:
    "Bring advertising platforms, property portals, communication channels and CRM systems into one connected sales workflow.",
  disclosure:
    "Integrations shown are part of the planned product scope. Availability depends on partner approvals and release timelines; none should be read as currently operational.",
};

export const mobile = {
  eyebrow: "Mobile CRM",
  heading: "Your real estate sales pipeline, wherever you go.",
  description:
    "Manage property enquiries, track buyer conversations, review lead qualification and coordinate site visits through a mobile-first experience.",
};

export const comparison = {
  eyebrow: "Compare Solutions",
  heading: "See how AI fits into your real estate sales workflow.",
  description:
    "Compare the planned AI automation capabilities with traditional manual calling and basic IVR systems.",
  columns: ["Our Planned AI Platform", "Manual Sales Team", "Basic IVR"],
  rows: [
    ["Instant Lead Response", "Supported by design", "Staff dependent", "Limited"],
    ["Natural AI Conversation", "Supported by design", "Human conversations", "Limited"],
    ["Multilingual Communication", "Configurable", "Staff dependent", "Configurable"],
    ["Automated Follow-ups", "Supported by design", "Limited", "Limited"],
    ["Lead Qualification", "Supported by design", "Manual", "Limited"],
    ["Database Reactivation", "Supported by design", "Manual", "Limited"],
    ["Site Visit Booking", "Supported by design", "Manual", "Limited"],
    ["CRM Integration", "Planned integrations", "Possible", "Possible"],
    ["Scalable Calling", "Infrastructure dependent", "Staff dependent", "Possible"],
  ],
};

export const faqs = {
  heading: "Everything you need to know.",
  items: [
    { q: "What is an AI voice agent for real estate?", a: "An automated voice assistant that contacts property enquiries, understands buyer requirements and initiates sales actions." },
    { q: "How quickly can the AI contact new leads?", a: "The system will be designed to initiate outreach automatically when a new lead arrives, subject to campaign settings and permitted calling hours." },
    { q: "Can AI qualify leads and book site visits?", a: "The planned workflow captures buyer requirements and schedules visits using available calendar slots." },
    { q: "Does it integrate with my existing CRM?", a: "CRM connections, APIs and webhook integrations are part of the planned product scope." },
    { q: "Can I use CRM features without AI calling?", a: "CRM-only workflows can be supported as a separate configuration." },
    { q: "Can it contact old property leads?", a: "Database reactivation will support eligible contacts, subject to consent and communication preferences." },
    { q: "Will AI replace my sales team?", a: "AI handles repetitive outreach and qualification, while sales professionals focus on consultations, negotiations and closing." },
  ],
};

export const finalCta = {
  eyebrow: "Built for Real Estate Businesses",
  heading: "Transform your real estate sales workflow with AI.",
  description: "Discover how intelligent calling, qualification and automated follow-ups can support your sales team.",
  primary: "Book a Demo",
  secondary: "Hear AI in Action",
};

export const footer = {
  columns: [
    { title: "Solutions", links: ["AI Voice Agents", "Lead Qualification", "Site Visit Booking", "Database Reactivation", "WhatsApp Automation"].map((l, i) => ({ label: l, href: ["#voice-ai", "#intelligence", "#how-it-works", "#problem", "#omnichannel"][i] })) },
    { title: "For Teams", links: ["Developers", "Channel Partners", "Marketing Agencies", "Call Centres"].map((l) => ({ label: l, href: "#use-cases" })) },
    { title: "Company", links: [{ label: "About Us", href: "#" }, { label: "Contact", href: "#contact" }, { label: "Book a Demo", href: "#demo" }, { label: "Integrations", href: "#integrations" }] },
    { title: "Legal", links: [{ label: "Privacy Policy", href: "#" }, { label: "Terms of Service", href: "#" }] },
  ],
};
