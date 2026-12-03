"use client";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";

/**
 * Keeps the server-rendered HTML of a section in place and defers React hydration
 * until the section is near the viewport, is targeted by a hash link, receives focus
 * or is clicked (the click is replayed after hydration so it is never lost).
 * Remaining sections hydrate one at a time in idle time a few seconds after load, so
 * the main thread is never blocked by hydrating all 18 sections at once.
 * On the client's first render React is handed an empty dangerouslySetInnerHTML,
 * which makes it leave the existing DOM untouched instead of hydrating it.
 */
let queue: Array<() => void> = [];
let scheduled = false;
function scheduleIdle() {
  if (scheduled) return;
  scheduled = true;
  const tick = () => {
    const next = queue.shift();
    if (next) next();
    if (queue.length) window.setTimeout(tick, 350);
    else scheduled = false;
  };
  window.setTimeout(tick, 4500);
}

function pathFrom(root: Element, target: Element): number[] {
  const path: number[] = [];
  let node: Element | null = target;
  while (node && node !== root) {
    const parent: Element | null = node.parentElement;
    if (!parent) return [];
    path.unshift(Array.prototype.indexOf.call(parent.children, node));
    node = parent;
  }
  return path;
}
function resolve(root: Element, path: number[]): Element | null {
  let node: Element | null = root;
  for (const i of path) { node = node?.children[i] ?? null; if (!node) return null; }
  return node;
}

export function LazyHydrate({ children, margin = "800px" }: { children: ReactNode; margin?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const pending = useRef<number[] | null>(null);
  const pendingFocus = useRef<number[] | null>(null);
  const [hydrated, setHydrated] = useState(typeof window === "undefined");

  // Replay a click, or restore focus, that arrived before hydration.
  useLayoutEffect(() => {
    if (!hydrated || !ref.current || (!pending.current && !pendingFocus.current)) return;
    const clickPath = pending.current; pending.current = null;
    const focusPath = pendingFocus.current; pendingFocus.current = null;
    const root = ref.current;
    if (focusPath) (resolve(root, focusPath) as HTMLElement | null)?.focus({ preventScroll: true });
    if (clickPath) (resolve(root, clickPath) as HTMLElement | null)?.closest<HTMLElement>("button, a, [role='tab'], input, select, textarea, summary, label")?.click();
  }, [hydrated]);

  useEffect(() => {
    if (hydrated) return;
    const el = ref.current;
    if (!el) return;
    let done = false;
    const go = () => { if (done) return; done = true; setHydrated(true); };
    // Interactions hydrate synchronously so the replayed click / restored focus lands before the next event.
    const goNow = () => { if (done) return; done = true; flushSync(() => setHydrated(true)); };
    if (!("IntersectionObserver" in window)) { go(); return; }
    // The wrapper is display:contents (no box), so observe the section itself.
    const box = el.firstElementChild ?? el;
    const io = new IntersectionObserver((entries) => { if (entries.some((e) => e.isIntersecting)) go(); }, { rootMargin: margin });
    io.observe(box);
    const onHash = () => { const t = location.hash && document.getElementById(location.hash.slice(1)); if (t && el.contains(t)) go(); };
    window.addEventListener("hashchange", onHash);
    const onClick = (e: MouseEvent) => { if (e.target instanceof Element) pending.current = pathFrom(el, e.target); goNow(); };
    const onFocus = (e: FocusEvent) => { if (e.target instanceof Element) pendingFocus.current = pathFrom(el, e.target); goNow(); };
    el.addEventListener("focusin", onFocus);
    el.addEventListener("click", onClick, true);
    queue.push(go);
    scheduleIdle();
    return () => { io.disconnect(); window.removeEventListener("hashchange", onHash); el.removeEventListener("focusin", onFocus); el.removeEventListener("click", onClick, true); queue = queue.filter((q) => q !== go); };
  }, [hydrated, margin]);

  if (hydrated) return <div ref={ref} className="contents">{children}</div>;
  return <div ref={ref} className="contents" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: "" }} />;
}
