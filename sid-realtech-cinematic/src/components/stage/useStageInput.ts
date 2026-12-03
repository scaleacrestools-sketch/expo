"use client";

import { useEffect } from "react";
import { MOBILE_QUERY } from "@/lib/assets";
import { useScene } from "@/scene/store";
import type { SceneId } from "@/scene/types";
import { AMENITIES, ROOMS } from "@/scene/content";

const HASH: Record<string, SceneId> = {
  explore: "BUILDING_EXPLORER",
  tower: "BUILDING_EXPLORER",
  residences: "BUILDING_EXPLORER",
  tour: "INTERIOR_TOUR",
  plans: "FLOOR_PLATE",
  lifestyle: "LIFESTYLE",
  aerial: "LOCATION",
};
/** Pages that used to be scenes now live at their own URL. */
const MOVED: Record<string, string> = { location: "/location", about: "/about", contact: "/contact" };

/** "#tour-bedroom" or "#lifestyle-gym" deep-links to a specific room or amenity. */
function applyHash() {
  const raw = window.location.hash.replace("#", "");
  if (!raw) return;
  if (MOVED[raw]) return window.location.replace(MOVED[raw]);
  const [key, sub] = raw.split(/-(.+)/);
  const target = HASH[key];
  if (!target) return;
  const s = useScene.getState();
  s.go(target);
  if (sub && key === "tour") {
    const i = ROOMS.findIndex((r) => r.id === sub);
    if (i >= 0) s.setRoom(i);
  }
  if (sub && key === "lifestyle") {
    const i = AMENITIES.findIndex((a) => a.id === sub);
    if (i >= 0) s.setAmenity(i);
  }
}

/** Picks the asset variant and wires scroll, touch and keyboard to the scene controller. */
export function useStageInput() {
  useEffect(() => {
    const mobile = window.matchMedia(MOBILE_QUERY);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    const device = () => {
      const variant = mobile.matches ? ("mobile" as const) : ("desktop" as const);
      const aspect = window.innerWidth / window.innerHeight;
      useScene.getState().setDevice({
        variant,
        mode: reduce.matches || conn?.saveData ? "poster" : "video",
        contain: variant === "desktop" ? aspect > 2.05 : aspect > 0.68,
      });
    };
    device();
    applyHash();
    window.addEventListener("hashchange", applyHash);

    const blocked = (t: EventTarget | null) =>
      useScene.getState().menuOpen || !!document.querySelector("dialog[open]") || (t instanceof Element && !!t.closest("[data-scrollable]"));

    let last = 0;
    const step = (dir: 1 | -1) => {
      const now = performance.now();
      if (now - last < 650) return;
      last = now;
      const s = useScene.getState();
      if (dir === 1) s.forward();
      else s.backward();
    };
    const onWheel = (e: WheelEvent) => {
      if (blocked(e.target) || Math.abs(e.deltaY) < 18) return;
      step(e.deltaY > 0 ? 1 : -1);
    };
    let ty = 0;
    let tx = 0;
    const onTouchStart = (e: TouchEvent) => {
      ty = e.touches[0].clientY;
      tx = e.touches[0].clientX;
    };
    const onTouchEnd = (e: TouchEvent) => {
      if (blocked(e.target)) return;
      const dy = ty - e.changedTouches[0].clientY;
      const dx = tx - e.changedTouches[0].clientX;
      const s = useScene.getState();
      const horizontal = s.scene === "INTERIOR_TOUR" || s.scene === "LIFESTYLE";
      if (horizontal && Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy)) return step(dx > 0 ? 1 : -1);
      if (!horizontal && Math.abs(dy) > 55 && Math.abs(dy) > Math.abs(dx)) step(dy > 0 ? 1 : -1);
    };
    const onKey = (e: KeyboardEvent) => {
      const s = useScene.getState();
      if (e.key === "Escape") {
        // An open dialog closes itself on Escape; do not also leave the scene.
        if (!document.querySelector("dialog[open]")) s.back();
        return;
      }
      if (blocked(e.target) || (e.target instanceof HTMLElement && /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName))) return;
      const onButton = e.target instanceof HTMLElement && /^(BUTTON|A)$/.test(e.target.tagName);
      if (e.key === "ArrowDown" || e.key === "PageDown" || e.key === "ArrowRight") {
        e.preventDefault();
        step(1);
      } else if (e.key === "ArrowUp" || e.key === "PageUp" || e.key === "ArrowLeft") {
        e.preventDefault();
        step(-1);
      } else if ((e.key === "Enter" || e.key === " ") && !onButton) {
        if (s.scene === "INTRO") s.start();
        else if (s.scene === "FLOOR_SELECTION") s.exploreResidence();
        else if (e.key === " ") step(1);
      }
    };

    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", device);
    mobile.addEventListener("change", device);
    reduce.addEventListener("change", device);
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", device);
      window.removeEventListener("hashchange", applyHash);
      mobile.removeEventListener("change", device);
      reduce.removeEventListener("change", device);
    };
  }, []);
}
