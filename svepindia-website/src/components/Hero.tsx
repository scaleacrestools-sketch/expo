"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { showreel } from "@/content/showreel";

const { scenes, fade, duration } = showreel;
const pad = (n: number) => String(n).padStart(2, "0");

/** Scene shown at time t: a scene counts once its fade-in is half done. */
function sceneAt(t: number) {
  let i = 0;
  scenes.forEach((s, k) => { if (k > 0 && t >= s.start + fade / 2) i = k; });
  // The loop ends by fading back into the opening scene.
  return t >= duration - fade / 2 ? 0 : i;
}

/**
 * Home hero: full-bleed showreel behind a stationary two-line headline.
 * One video file carries every scene with baked-in crossfades, so changing scene
 * never shows a blank frame. Previous/next seek inside that file.
 */
export function Hero() {
  const video = useRef<HTMLVideoElement>(null);
  const section = useRef<HTMLElement>(null);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  /** False while the poster (a concept visual) is showing, before the first frame of footage plays. */
  const [started, setStarted] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const [announce, setAnnounce] = useState("");
  const pausedByUser = useRef(false);

  // Choose the file for this screen, then autoplay unless the visitor prefers reduced motion or saves data.
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    const portrait = window.matchMedia("(max-width: 760px) and (orientation: portrait)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;
    const webm = v.canPlayType('video/webm; codecs="vp9"') !== "";
    const files = portrait ? showreel.mobile : showreel.desktop;
    if (portrait) v.poster = showreel.mobile.poster;
    v.src = webm ? files.webm : files.mp4;
    if (reduce || saveData) {
      pausedByUser.current = true;
      setUserPaused(true);
      return;
    }
    v.play().catch(() => {});
  }, []);

  // Pause while the hero is off screen; resume when it returns (unless the visitor paused it).
  useEffect(() => {
    const v = video.current, el = section.current;
    if (!v || !el) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { if (!pausedByUser.current) v.play().catch(() => {}); }
      else v.pause();
    }, { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const go = useCallback((dir: 1 | -1) => {
    const v = video.current;
    if (!v) return;
    const next = (sceneAt(v.currentTime) + dir + scenes.length) % scenes.length;
    v.currentTime = next === 0 ? 0 : Math.min(scenes[next].start + fade, duration - 0.1);
    setIndex(next);
    setAnnounce(`Scene ${next + 1} of ${scenes.length}: ${scenes[next].title}`);
  }, []);

  const toggle = useCallback(() => {
    const v = video.current;
    if (!v) return;
    if (v.paused) { pausedByUser.current = false; setUserPaused(false); v.play().catch(() => {}); }
    else { pausedByUser.current = true; setUserPaused(true); v.pause(); }
  }, []);

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") { e.preventDefault(); go(1); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); go(-1); }
  };

  const scene = scenes[index];

  return (
    <section ref={section} className="h-hero" aria-labelledby="hero-title" aria-roledescription="showreel">
      <div className="h-hero__media" aria-hidden="true">
        <video
          ref={video}
          muted
          loop
          playsInline
          preload="metadata"
          poster={showreel.desktop.poster}
          onTimeUpdate={(e) => { const i = sceneAt(e.currentTarget.currentTime); if (i !== index) setIndex(i); }}
          onPlay={() => setPlaying(true)}
          onPlaying={() => setStarted(true)}
          onPause={() => setPlaying(false)}
        />
      </div>

      <div className="h-hero__inner">
        <h1 id="hero-title" className="h-hero__title">
          <span className="h-hero__line h-hero__line--1">Creating Experiences.</span>
          <span className="h-hero__line h-hero__line--2"><span>Connecting People.</span></span>
        </h1>
      </div>

      <div className="h-hero__bar">
        <p className="h-hero__caption" aria-hidden="true">
          {started ? (
            <>
              <span className="h-hero__scene">{scene.title}</span>
              <span className="h-hero__note">{scene.motion === "ai" ? "SVEP event photograph, motion added with AI" : "SVEP event photograph"}</span>
            </>
          ) : (
            <span className="h-hero__note">Concept visual</span>
          )}
        </p>
        <div className="h-hero__controls" role="group" aria-label="Showreel controls" onKeyDown={onKey}>
          <button type="button" className="h-hero__btn" onClick={() => go(-1)} aria-label="Previous scene">
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg>
          </button>
          <button type="button" className="h-hero__btn" onClick={() => go(1)} aria-label="Next scene">
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg>
          </button>
          <button type="button" className="h-hero__btn" onClick={toggle} aria-label={playing ? "Pause showreel" : "Play showreel"} aria-pressed={userPaused}>
            {playing
              ? <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14" stroke="currentColor" strokeWidth="1.8" /></svg>
              : <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l12.5-7.5z" fill="currentColor" /></svg>}
          </button>
          <p className="h-hero__count" aria-hidden="true"><b>{pad(index + 1)}</b> / {pad(scenes.length)}</p>
        </div>
        <p className="sr-only" aria-live="polite">{announce}</p>
      </div>
    </section>
  );
}
