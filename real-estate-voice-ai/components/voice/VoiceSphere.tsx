"use client";
import * as React from "react";

export type SphereMode = "idle" | "ai" | "buyer" | "paused" | "done" | "simulated";

/**
 * Signature VoiceSphere — a canvas-rendered spherical network of dots with waveform rings.
 * `getLevel` returns a 0..1 amplitude from the Web Audio analyser (or a scripted level in simulated mode).
 * Rendering pauses off-screen, when the tab is hidden, and respects prefers-reduced-motion.
 */
export function VoiceSphere({
  size = 360,
  mode = "idle",
  getLevel,
  getSpectrum,
  className = "",
  density = 1,
}: {
  size?: number;
  mode?: SphereMode;
  getLevel?: () => number;
  getSpectrum?: () => Float32Array | null;
  className?: string;
  density?: number;
}) {
  const ref = React.useRef<HTMLCanvasElement>(null);
  const modeRef = React.useRef<SphereMode>(mode);
  modeRef.current = mode;
  const levelRef = React.useRef(getLevel);
  levelRef.current = getLevel;
  const specRef = React.useRef(getSpectrum);
  specRef.current = getSpectrum;

  React.useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = size * dpr;
    canvas.height = size * dpr;

    // Fibonacci sphere points
    const N = Math.round(560 * density);
    const pts: { x: number; y: number; z: number; r: number }[] = [];
    const phi = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < N; i++) {
      const y = 1 - (i / (N - 1)) * 2;
      const rad = Math.sqrt(1 - y * y);
      const th = phi * i;
      pts.push({ x: Math.cos(th) * rad, y, z: Math.sin(th) * rad, r: 0.6 + Math.random() * 0.9 });
    }

    let raf = 0;
    let running = true;
    let visible = true;
    let t = 0;
    let smooth = 0;
    let rotY = 0;
    let rotX = 0.35;
    const R = size * 0.4;
    const cx = size / 2, cy = size / 2;

    const draw = () => {
      const m = modeRef.current;
      const live = m === "ai" || m === "buyer" || m === "simulated";
      const target = live ? Math.min(1, Math.max(0, levelRef.current?.() ?? 0)) : 0;
      smooth += (target - smooth) * 0.18;
      const breathe = 0.5 + 0.5 * Math.sin(t * 0.9);
      const amp = live ? smooth : 0;
      t += 0.016;
      rotY += 0.0022 + amp * 0.004;
      rotX = 0.35 + Math.sin(t * 0.25) * 0.08;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, size, size);

      // Ambient glow
      const glowR = R * (1.25 + amp * 0.2);
      const g = ctx.createRadialGradient(cx, cy, R * 0.2, cx, cy, glowR);
      const purple = m === "buyer" ? "167,139,250" : "101,66,245";
      const glowA = m === "done" ? 0.14 : 0.1 + amp * 0.18 + (live ? 0 : breathe * 0.03);
      g.addColorStop(0, `rgba(${purple},${glowA})`);
      g.addColorStop(1, "rgba(13,11,22,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, size, size);

      // Waveform rings
      const spec = live ? specRef.current?.() ?? null : null;
      const rings = 3;
      for (let k = 0; k < rings; k++) {
        const base = R * (1.02 + k * 0.09) + (live ? amp * R * 0.12 * (k + 1) : breathe * 2);
        ctx.beginPath();
        const segs = 96;
        for (let s = 0; s <= segs; s++) {
          const a = (s / segs) * Math.PI * 2;
          let d = 0;
          if (spec && spec.length) {
            const idx = Math.floor((s / segs) * (spec.length * 0.6));
            const v = spec[Math.min(spec.length - 1, idx)];
            d = v * R * 0.14 * (1 + k * 0.4);
          } else if (live) {
            d = Math.sin(a * (6 + k * 2) + t * 3) * amp * R * 0.05;
          } else {
            d = Math.sin(a * 5 + t * 1.2 + k) * 1.2;
          }
          const rr = base + d;
          const x = cx + Math.cos(a) * rr * 1.0;
          const y = cy + Math.sin(a) * rr * 0.36 + Math.sin(t * 0.6 + k) * 2; // elliptical ring (perspective)
          if (s === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = `rgba(${purple},${(0.16 - k * 0.04) + amp * 0.2})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // Points
      const cosY = Math.cos(rotY), sinY = Math.sin(rotY);
      const cosX = Math.cos(rotX), sinX = Math.sin(rotX);
      const scale = R * (1 + amp * 0.08 + (live ? 0 : breathe * 0.012));
      const sorted: { sx: number; sy: number; z: number; r: number }[] = [];
      for (const p of pts) {
        let x = p.x * cosY - p.z * sinY;
        let z = p.x * sinY + p.z * cosY;
        let y = p.y * cosX - z * sinX;
        z = p.y * sinX + z * cosX;
        // Audio displacement along normal
        const disp = live ? 1 + Math.sin(p.y * 7 + t * 4) * amp * 0.06 : 1;
        x *= disp; y *= disp;
        const persp = 1 / (1.32 - z * 0.32);
        sorted.push({ sx: cx + x * scale * persp, sy: cy + y * scale * persp, z, r: p.r });
      }
      for (const q of sorted) {
        const depth = (q.z + 1) / 2; // 0 back → 1 front
        const alpha = 0.12 + depth * 0.75;
        const rad = q.r * (0.55 + depth * 0.9) * (1 + amp * 0.3);
        if (m === "done") ctx.fillStyle = `rgba(190,170,255,${alpha})`;
        else if (m === "buyer") ctx.fillStyle = `rgba(${depth > 0.6 ? "226,218,255" : "167,139,250"},${alpha})`;
        else ctx.fillStyle = `rgba(${depth > 0.7 ? "232,226,255" : "142,115,255"},${alpha})`;
        ctx.beginPath();
        ctx.arc(q.sx, q.sy, rad, 0, Math.PI * 2);
        ctx.fill();
      }

      // Equator highlight line
      ctx.beginPath();
      ctx.ellipse(cx, cy, scale * 0.98, scale * 0.98 * Math.abs(sinX) * 0.95, 0, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(${purple},${0.18 + amp * 0.25})`;
      ctx.lineWidth = 0.8;
      ctx.stroke();

      if (running && visible && !reduce) raf = requestAnimationFrame(draw);
    };

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !reduce) { cancelAnimationFrame(raf); raf = requestAnimationFrame(draw); }
    }, { threshold: 0.05 });
    io.observe(canvas);
    const onVis = () => { running = !document.hidden; if (running && visible && !reduce) { cancelAnimationFrame(raf); raf = requestAnimationFrame(draw); } };
    document.addEventListener("visibilitychange", onVis);
    draw();
    return () => { running = false; cancelAnimationFrame(raf); io.disconnect(); document.removeEventListener("visibilitychange", onVis); };
  }, [size, density]);

  return <canvas ref={ref} style={{ width: size, height: size }} className={className} aria-hidden="true" />;
}
