import { img } from "@/lib/images";
import type { Insight } from "./types";

/** The two posts on svepindia.com. Only titles and excerpts survive; no detail pages until full text is supplied. */
export const insights: Insight[] = [
  {
    slug: "best-hotels-and-resorts-for-destination-wedding-in-goa",
    title: "The Best Hotels & Resorts for a Destination Wedding in Goa",
    category: "Destination Wedding",
    excerpt: "Imagine it's your wedding day: an awe-inspiring entry, a secluded venue and your loved ones by your side, enjoying every moment. Everyone wants it to be a grand one…",
    image: img("services/wedding-mandap", "A floral wedding mandap set-up by Smart Vision"),
  },
  {
    slug: "unique-places-for-destination-wedding-in-india",
    title: "Unique Places for a Destination Wedding in India",
    category: "Destination Wedding",
    excerpt: "Dates finalised, guests shortlisted, colours chosen… what now? Where to make it all happen. As soon as you find the right one to spend your life with, you want to make your special day…",
    image: img("gallery/wedding-decor-collage", "Floral wedding décor"),
  },
];
