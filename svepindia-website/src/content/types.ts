import type { Img } from "@/lib/images";

export type Service = {
  slug: string;
  title: string;
  short: string;
  /** Original SVEP wording, lightly edited for readability. */
  intro: string;
  body: string[];
  capabilities: { title: string; text?: string }[];
  image: Img;
  related: string[];
  projects: string[];
  enquiryType: string;
};

export type Project = {
  slug: string;
  title: string;
  category: string;
  /** Only facts visible in SVEP's own photographs or published by SVEP. */
  overview: string[];
  facts: { label: string; value: string }[];
  services: string[];
  hero: Img;
  images: Img[];
  layout: "wide" | "split-left" | "split-right";
};

export type EventItem = {
  slug: string;
  name: string;
  category: string;
  city: string;
  venue?: string;
  address?: string;
  /** ISO dates. When only the year is known, set `year` and leave these out. */
  start?: string;
  end?: string;
  year?: number;
  dateLabel: string;
  timeLabel?: string;
  summary: string;
  details: string[];
  highlights?: { title: string; items: string[] }[];
  image?: Img;
  website?: string;
  actions: { label: string; href: string; kind: "registration" | "stall" | "sponsorship" | "website" }[];
};

export type Insight = { slug: string; title: string; category: string; excerpt: string; date?: string; body?: string[]; image?: Img };
export type GalleryItem = { image: Img; category: string; caption: string; size?: "wide" | "tall" | "small" };
export type Testimonial = { quote: string; name: string; role: string; company: string };
export type Client = { name: string; logo: string; width: number; height: number };
export type TeamMember = { name: string; role: string; photo?: Img };
