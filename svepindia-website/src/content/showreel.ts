/**
 * Home hero showreel: one continuous 26-second loop (6 scenes, 0.8 s crossfades),
 * cut from SVEP's own event photographs. See docs/hero-video.md.
 *
 * `motion` says how each scene was made, and is shown in the hero caption:
 * - "ai": photograph animated with Higgsfield image-to-video (grok_video_v15_lite).
 *   The camera move and small movements of people are generated and are not documentary footage.
 * - "camera": the still photograph with a slow pan/zoom only.
 */
export type Scene = { title: string; start: number; motion: "ai" | "camera" };

export const showreel = {
  desktop: { mp4: "/video/svep-hero-desktop.mp4", webm: "/video/svep-hero-desktop.webm", poster: "/video/svep-hero-poster.webp" },
  mobile: { mp4: "/video/svep-hero-mobile.mp4", poster: "/video/svep-hero-poster-mobile.webp" },
  duration: 26,
  /** Seconds between scene starts, and the crossfade length. */
  step: 4.2,
  fade: 0.8,
  scenes: [
    { title: "FMC Surge Conference", start: 0, motion: "ai" },
    { title: "Exhibition floor", start: 4.2, motion: "camera" },
    { title: "BUSY Partner Connect 2020", start: 8.4, motion: "ai" },
    { title: "M.P. Products ceremony", start: 12.6, motion: "camera" },
    { title: "Smart Vision award ceremony", start: 16.8, motion: "ai" },
    { title: "Seminar audience", start: 21.0, motion: "camera" },
  ] satisfies Scene[],
};
