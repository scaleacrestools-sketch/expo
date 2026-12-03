export type Integration = { key: string; name: string; category: "source" | "destination"; status: "planned" | "roadmap" };

export const sources: Integration[] = [
  { key: "meta", name: "Meta Ads", category: "source", status: "planned" },
  { key: "google", name: "Google Ads", category: "source", status: "planned" },
  { key: "99acres", name: "99acres", category: "source", status: "planned" },
  { key: "housing", name: "Housing.com", category: "source", status: "planned" },
  { key: "magicbricks", name: "Magicbricks", category: "source", status: "planned" },
  { key: "forms", name: "Website Forms", category: "source", status: "planned" },
];

export const destinations: Integration[] = [
  { key: "whatsapp", name: "WhatsApp", category: "destination", status: "planned" },
  { key: "salesforce", name: "Salesforce", category: "destination", status: "planned" },
  { key: "hubspot", name: "HubSpot", category: "destination", status: "planned" },
  { key: "gmail", name: "Gmail", category: "destination", status: "planned" },
  { key: "webhooks", name: "Webhooks & API", category: "destination", status: "planned" },
  { key: "scaletrack", name: "ScaleTrack CRM", category: "destination", status: "planned" },
];
