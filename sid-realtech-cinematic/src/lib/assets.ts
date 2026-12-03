export type VideoVariant = "desktop" | "mobile";

/** Breakpoint used to choose the video composition. Portrait screens get the 9:16 cut. */
export const MOBILE_QUERY = "(max-aspect-ratio: 4/5), (max-width: 767px) and (orientation: portrait)";

export const videoSources = (sceneId: string, variant: VideoVariant) => [
  { src: `/videos/${variant}/${sceneId}.mp4`, type: "video/mp4" },
  { src: `/videos/${variant}/${sceneId}.webm`, type: "video/webm" },
];

export const posterFor = (sceneId: string, variant: VideoVariant) =>
  `/assets/posters/${sceneId}-${variant}.webp`;

export const logos = {
  light: "/assets/logos/sid-realtech-logo-light.webp",
  dark: "/assets/logos/sid-realtech-logo.webp",
} as const;
