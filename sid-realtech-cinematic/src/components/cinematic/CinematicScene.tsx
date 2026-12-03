"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import type { Scene } from "@/data/scenes";
import { MOBILE_QUERY, posterFor, videoSources } from "@/lib/assets";
import { prefersReducedMotion, registerGsap } from "@/lib/animations";
import { useDeviceVideo } from "@/hooks/useDeviceVideo";
import { useScrollVideo } from "@/hooks/useScrollVideo";
import { SceneCaption } from "./SceneCaption";

interface Props {
  scene: Scene;
  index: number;
  /** First scene: eager poster + video, no fade-in from black. */
  priority?: boolean;
  /** Overlap the previous scene so the hand-over is a dip to black, not dead scroll. */
  overlapPrevious?: boolean;
  /** Last scene before regular content: no fade-out to black. */
  holdEnd?: boolean;
  children?: ReactNode;
}

export function CinematicScene({ scene, index, priority, overlapPrevious, holdEnd, children }: Props) {
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const fadeRef = useRef<HTMLDivElement>(null);
  const timeline = useRef<gsap.core.Timeline | null>(null);
  const { variant, mode } = useDeviceVideo();
  const [near, setNear] = useState(Boolean(priority));
  const [videoReady, setVideoReady] = useState(false);
  const [failed, setFailed] = useState(false);

  // Lazy-load: attach sources only when the scene is within ~1.5 viewports.
  useEffect(() => {
    if (near || !sectionRef.current) return;
    const io = new IntersectionObserver(
      (entries) => entries.some((e) => e.isIntersecting) && setNear(true),
      { rootMargin: "150% 0px 150% 0px" },
    );
    io.observe(sectionRef.current);
    return () => io.disconnect();
  }, [near]);

  const showVideo = variant !== null && mode !== "poster" && !failed;
  const sourceKey = showVideo && near ? `${variant}` : null;

  useEffect(() => {
    setVideoReady(false);
    videoRef.current?.load();
  }, [sourceKey]);

  // One timeline per scene for captions and the black dip; driven by the scene's single ScrollTrigger.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const { gsap } = registerGsap();
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ paused: true, defaults: { ease: "power2.out" } });
      tl.set({}, {}, 1); // timeline length is exactly 1 (= scroll progress)
      if (overlapPrevious) tl.fromTo(fadeRef.current, { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.05, ease: "none" }, 0);
      if (!holdEnd) tl.fromTo(fadeRef.current, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.05, ease: "none", immediateRender: false }, 0.95);
      const dy = prefersReducedMotion() ? 0 : 36;
      const nodes = stage.querySelectorAll<HTMLElement>("[data-caption]");
      scene.captions.forEach((c, i) => {
        const el = nodes[i];
        if (!el) return;
        if (c.at <= 0) gsap.set(el, { autoAlpha: 1, y: 0 });
        else tl.fromTo(el, { autoAlpha: 0, y: dy }, { autoAlpha: 1, y: 0, duration: Math.min(0.08, c.at) }, c.at - Math.min(0.08, c.at));
        if (c.until < 1) tl.to(el, { autoAlpha: 0, y: -dy * 0.66, duration: 0.05, ease: "power1.in" }, c.until);
      });
      timeline.current = tl;
    }, stage);
    return () => {
      ctx.revert();
      timeline.current = null;
    };
  }, [scene, overlapPrevious, holdEnd]);

  const effectiveMode = useScrollVideo({
    sectionRef,
    videoRef,
    mode: showVideo ? mode : "poster",
    sourceKey,
    // An overlapped stage stays hidden until its own start, so it never slides over the previous scene.
    onReached: (reached) => {
      if (overlapPrevious && stageRef.current) stageRef.current.style.visibility = reached ? "visible" : "hidden";
    },
    onProgress: (p) => {
      const tl = timeline.current;
      if (!tl) return;
      const { gsap } = registerGsap();
      gsap.to(tl, { progress: p, duration: 0.35, ease: "power1.out", overwrite: true });
    },
  });

  const vhLength = scene.length * 100;

  return (
    <section
      ref={sectionRef}
      aria-labelledby={`${scene.id}-label`}
      data-scene={scene.id}
      className="scene relative"
      style={{
        height: `${vhLength}svh`,
        marginTop: overlapPrevious ? "-100svh" : undefined,
        zIndex: index + 1,
      }}
    >
      {/* Anchor sits just past the dip-to-black so navigation lands on a visible frame. */}
      <span id={scene.anchor} aria-hidden className="absolute left-0" style={{ top: `${vhLength * 0.07}svh` }} />
      <h2 id={`${scene.id}-label`} className="sr-only">
        {scene.label}
      </h2>
      <div
        ref={stageRef}
        className="sticky top-0 h-svh w-full overflow-hidden bg-ink"
        style={overlapPrevious ? { visibility: "hidden" } : undefined}
      >
        <picture>
          <source media={MOBILE_QUERY} srcSet={posterFor(scene.id, "mobile")} type="image/webp" />
          <img
            src={posterFor(scene.id, "desktop")}
            alt={scene.alt}
            className="absolute inset-0 h-full w-full object-cover"
            fetchPriority={priority ? "high" : "auto"}
            loading={priority ? "eager" : "lazy"}
            decoding="async"
          />
        </picture>

        {showVideo && (
          <video
            ref={videoRef}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${videoReady ? "opacity-100" : "opacity-0"}`}
            muted
            playsInline
            disablePictureInPicture
            preload={near ? "auto" : "none"}
            aria-hidden
            tabIndex={-1}
            loop={effectiveMode === "autoplay"}
            onLoadedData={() => setVideoReady(true)}
            onError={() => setFailed(true)}
          >
            {sourceKey && variant &&
              videoSources(scene.id, variant).map((s) => <source key={s.src} src={s.src} type={s.type} />)}
          </video>
        )}

        {/* Legibility: soft vignette, never a flat colour wash over the architecture. */}
        <div aria-hidden className="scene-vignette pointer-events-none absolute inset-0" />

        <div className="relative z-10 flex h-full w-full flex-col justify-end px-5 pb-[max(6.5rem,12svh)] sm:px-10 lg:px-20">
          <div className="relative grid">
            {scene.captions.map((c, i) => (
              <div key={i} className="col-start-1 row-start-1 flex">
                <SceneCaption caption={c} />
              </div>
            ))}
          </div>
        </div>

        {children}

        <p className="absolute right-5 bottom-5 z-10 text-[0.65rem] uppercase tracking-[0.25em] text-cream/55 sm:right-10">
          {scene.credit}
        </p>
        <div ref={fadeRef} aria-hidden className="pointer-events-none absolute inset-0 z-20 bg-ink opacity-0" />
      </div>
    </section>
  );
}
