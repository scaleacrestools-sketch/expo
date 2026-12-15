import { img } from "@/lib/images";
import type { GalleryItem } from "./types";

/** Photographs from SVEP's own site only (docs/asset-inventory.md). */
export const gallery: GalleryItem[] = [
  { image: img("hero/conference-stage", "Surge conference stage with LED screens"), category: "Conferences", caption: "Surge conference stage", size: "wide" },
  { image: img("gallery/busy-partner-connect-group", "BUSY Partner Connect 2020 group photograph"), category: "Corporate", caption: "BUSY Partner Connect 2020" },
  { image: img("gallery/rotary-district-3012-ceremony", "District 3012 Thanksgiving Ceremony on stage"), category: "Ceremonies & awards", caption: "District 3012 Thanksgiving Ceremony", size: "tall" },
  { image: img("services/wedding-mandap", "Floral wedding mandap"), category: "Weddings", caption: "Wedding mandap", size: "wide" },
  { image: img("gallery/awards-ceremony-smart-vision", "Award recipients with plaques at a Smart Vision ceremony"), category: "Ceremonies & awards", caption: "Smart Vision award ceremony" },
  { image: img("gallery/busy-partner-connect-stage", "Presenter on the BUSY Partner Connect stage"), category: "Conferences", caption: "BUSY Partner Connect 2020" },
  { image: img("gallery/venue-exhibition-floor", "Exhibition floor with stalls and visitors"), category: "Exhibitions", caption: "Exhibition floor", size: "tall" },
  { image: img("gallery/mp-products-lamp-lighting", "Lamp-lighting ceremony at an M.P. Products event"), category: "Corporate", caption: "M.P. Products" },
  { image: img("gallery/smart-vision-team-awards", "The Smart Vision team with an award"), category: "Team", caption: "The Smart Vision team" },
  { image: img("gallery/district-training-camp", "District-level training programme in a hall"), category: "Government", caption: "District training programme" },
  { image: img("gallery/audience-seminar", "Delegates at round tables during a programme"), category: "Conferences", caption: "Business programme" },
  { image: img("gallery/venue-stage-setup", "Concert stage set with lighting before a show"), category: "Entertainment", caption: "Stage set before a show", size: "tall" },
  { image: img("gallery/business-meet-banquet", "Guests seated at banquet rounds"), category: "Corporate", caption: "Business meet" },
  { image: img("gallery/destination-wedding-collage", "Collage of destination wedding set-ups"), category: "Weddings", caption: "Destination wedding set-ups" },
  { image: img("gallery/wedding-decor-collage", "Collage of floral wedding décor"), category: "Weddings", caption: "Wedding décor" },
  { image: img("gallery/womens-meet-audience", "Women seated in the audience at a meet"), category: "Corporate", caption: "Women's meet", size: "small" },
  { image: img("gallery/womens-meet-stage", "Speaker with a microphone at a women's meet"), category: "Corporate", caption: "Women's meet", size: "small" },
];

export const galleryCategories = ["All", ...Array.from(new Set(gallery.map((g) => g.category)))];
