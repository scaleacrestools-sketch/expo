"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { clipFor, fadeBetween, posterSrc, predictNext, videoSrc } from "@/scene/media";
import { useScene } from "@/scene/store";

/**
 * Two persistent <video> layers over a poster layer.
 * While layer A plays, layer B preloads the clip most likely to come next; a scene
 * change starts B and crossfades (or cuts, when the frames match) before A is paused.
 * Nothing is unmounted between scenes, so there is never a blank frame.
 */
export function VideoEngine() {
  const refs = [useRef<HTMLVideoElement>(null), useRef<HTMLVideoElement>(null)];
  const active = useRef(0);
  const current = useRef<string | null>(null);
  const token = useRef(0);
  const pending = useRef<(() => void) | null>(null);

  const scene = useScene((s) => s.scene);
  const level = useScene((s) => s.level);
  const room = useScene((s) => s.room);
  const roomPhase = useScene((s) => s.roomPhase);
  const amenity = useScene((s) => s.amenity);
  const variant = useScene((s) => s.variant);
  const mode = useScene((s) => s.mode);
  const contain = useScene((s) => s.contain);
  const paused = useScene((s) => s.paused);

  const media = useMemo(() => ({ scene, level, room, roomPhase, amenity }), [scene, level, room, roomPhase, amenity]);
  const clip = useMemo(() => clipFor(media), [media]);
  const next = useMemo(() => predictNext(media), [media]);
  const [posters, setPosters] = useState<{ prev?: string; cur?: string }>({});
  // Bumped when a transition has fully settled; only then may the idle layer be reused for preloading.
  const [settled, setSettled] = useState(0);
  const showPoster = (src: string) => setPosters((p) => (p.cur === src ? p : { prev: p.cur, cur: src }));

  // ---- scene change -------------------------------------------------------
  useEffect(() => {
    if (!variant) return;
    const { setTransition, clipEnded } = useScene.getState();
    pending.current?.();
    const my = ++token.current;
    const stale = () => token.current !== my;

    if (mode === "poster") {
      current.current = clip.id;
      showPoster(posterSrc(clip.id, variant, !clip.loop));
      setTransition("idle");
      if (clip.loop) return;
      const t = window.setTimeout(() => !stale() && clipEnded(clip.id), 1100);
      return () => window.clearTimeout(t);
    }

    if (current.current === clip.id) return;
    const incoming = refs[1 - active.current].current!;
    const outgoing = refs[active.current].current!;
    const fade = fadeBetween(current.current, clip);
    if (incoming.dataset.clip !== clip.id) {
      incoming.dataset.clip = clip.id;
      incoming.src = videoSrc(clip.id, variant);
      incoming.load();
    }
    incoming.loop = clip.loop;

    const timers: number[] = [];
    timers.push(window.setTimeout(() => !stale() && setTransition("loading"), 400));

    const finish = () => {
      pending.current = null;
      gsap.killTweensOf(incoming);
      incoming.style.opacity = "1";
      outgoing.style.opacity = "0";
      outgoing.pause();
      active.current = 1 - active.current;
      current.current = clip.id;
      showPoster(posterSrc(clip.id, variant));
      setTransition("idle");
      setSettled((n) => n + 1);
    };

    const begin = () => {
      if (stale()) return;
      timers.forEach(window.clearTimeout);
      setTransition("transitioning");
      try {
        incoming.currentTime = 0;
      } catch {
        /* not seekable yet: plays from the start anyway */
      }
      incoming.play().catch(() => undefined);
      const reveal = () => {
        if (stale()) return;
        incoming.style.zIndex = "2";
        outgoing.style.zIndex = "1";
        pending.current = finish;
        gsap.fromTo(incoming, { opacity: fade ? 0 : 1 }, { opacity: 1, duration: fade, ease: "power2.inOut", onComplete: () => !stale() && finish() });
      };
      // For a matched cut, wait until the first frame is actually on screen.
      if (fade === 0 && "requestVideoFrameCallback" in incoming) {
        let done = false;
        const once = () => {
          if (done) return;
          done = true;
          reveal();
        };
        incoming.requestVideoFrameCallback(once);
        timers.push(window.setTimeout(once, 300));
      } else reveal();
    };

    // Could not play (network, codec): fall back to the original still so the journey continues.
    const fail = () => {
      if (stale()) return;
      timers.forEach(window.clearTimeout);
      incoming.removeEventListener("canplay", begin);
      refs.forEach((r) => {
        r.current!.style.opacity = "0";
        r.current!.pause();
      });
      current.current = clip.id;
      showPoster(posterSrc(clip.id, variant, !clip.loop));
      setTransition("idle");
      if (!clip.loop) timers.push(window.setTimeout(() => !stale() && clipEnded(clip.id), 1400));
    };

    if (incoming.readyState >= 3) begin();
    else incoming.addEventListener("canplay", begin, { once: true });
    incoming.addEventListener("error", fail, { once: true });
    timers.push(window.setTimeout(() => incoming.readyState < 3 && fail(), 15000));

    return () => {
      timers.forEach(window.clearTimeout);
      incoming.removeEventListener("canplay", begin);
      incoming.removeEventListener("error", fail);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clip.id, variant, mode]);

  // ---- visitor play / pause (the flight) ----
  useEffect(() => {
    const v = refs[active.current].current;
    if (!v || mode !== "video") return;
    if (paused) v.pause();
    else if (v.paused && current.current === v.dataset.clip) v.play().catch(() => undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paused]);

  // ---- preload the likely next clip into the idle layer ---------------------
  useEffect(() => {
    if (!variant || mode !== "video" || !next || current.current !== clip.id || next === clip.id || pending.current) return;
    const idle = refs[1 - active.current].current!;
    if (idle.dataset.clip === next) return;
    idle.dataset.clip = next;
    idle.src = videoSrc(next, variant);
    idle.load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [next, settled, variant, mode]);

  const fit = contain ? "object-contain" : "object-cover";
  const layer = (i: number) => (
    <video
      ref={refs[i]}
      muted
      playsInline
      preload="auto"
      disablePictureInPicture
      aria-hidden
      tabIndex={-1}
      className={`absolute inset-0 h-full w-full ${fit}`}
      style={{ opacity: 0 }}
      onEnded={(e) => useScene.getState().clipEnded(e.currentTarget.dataset.clip ?? "")}
      onTimeUpdate={(e) => {
        const v = e.currentTarget;
        if (v.dataset.clip === current.current && !v.loop && v.duration) useScene.getState().setProgress(v.currentTime / v.duration);
      }}
    />
  );

  return (
    <div className="absolute inset-0 isolate bg-ink" data-clip={clip.id}>
      {posters.prev && <img key={posters.prev} src={posters.prev} alt="" className={`absolute inset-0 h-full w-full ${fit}`} />}
      {posters.cur && <img key={posters.cur} src={posters.cur} alt="" className={`poster-in absolute inset-0 h-full w-full ${fit}`} />}
      {!posters.cur && variant && <img src={posterSrc(clip.id, variant)} alt="" className={`absolute inset-0 h-full w-full ${fit}`} />}
      {layer(0)}
      {layer(1)}
    </div>
  );
}
