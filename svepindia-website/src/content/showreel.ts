/**
 * Home hero showreel: one seamless 12.6-second loop of three moving scenes with 0.8 s crossfades.
 * Built by scripts/build-showreel.sh. See docs/hero-video.md.
 *
 * Every scene is moving footage: an SVEP event photograph animated with Higgsfield image-to-video
 * (grok_video_v15_lite). The camera move and small movements of people are generated, so the hero
 * caption says so and never presents them as documentary footage. No still-photo pans are used.
 */
export type Scene = { title: string; start: number; motion: "ai" | "camera" };

export const showreel = {
  desktop: { mp4: "/video/svep-hero-desktop.mp4", webm: "/video/svep-hero-desktop.webm", poster: "/video/svep-hero-poster.webp" },
  mobile: { mp4: "/video/svep-hero-mobile.mp4", webm: "/video/svep-hero-mobile.webm", poster: "/video/svep-hero-poster-mobile.webp" },
  duration: 12.6,
  /** Crossfade length in seconds. A scene's start is where its fade-in begins. */
  fade: 0.8,
  scenes: [
    { title: "FMC Surge Conference", start: 0, motion: "ai" },
    { title: "BUSY Partner Connect 2020", start: 3.4, motion: "ai" },
    { title: "Smart Vision award ceremony", start: 7.6, motion: "ai" },
  ] satisfies Scene[],
};
