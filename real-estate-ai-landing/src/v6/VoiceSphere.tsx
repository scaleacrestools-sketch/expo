import { useEffect, useRef } from 'react';

/**
 * Original voice sphere: ~1,500 points on a rotating sphere whose surface ripples with the live audio level.
 * Colour follows the speaker (violet for the AI agent, warm for the buyer). Canvas 2D, no libraries.
 */
export function VoiceSphere({ level, speaker, active, reduced, className = '' }: { level: number; speaker: 'ai' | 'buyer' | null; active: boolean; reduced: boolean; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const live = useRef({ level: 0, speaker: null as 'ai' | 'buyer' | null }); live.current = { level, speaker };
  useEffect(() => {
    const cv = ref.current; if (!cv) return; const ctx = cv.getContext('2d'); if (!ctx) return;
    const N = 2600; const pts = new Float32Array(N * 3); const g = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < N; i++) { const y = 1 - (i / (N - 1)) * 2; const r = Math.sqrt(1 - y * y); const th = g * i; pts[i * 3] = Math.cos(th) * r; pts[i * 3 + 1] = y; pts[i * 3 + 2] = Math.sin(th) * r; }
    let w = 0, h = 0, raf = 0, t = 2.4, running = false, lv = 0, warm = 0, last = performance.now();
    const size = () => { const d = Math.min(2, window.devicePixelRatio || 1); const b = cv.getBoundingClientRect(); w = b.width; h = b.height; cv.width = Math.round(w * d); cv.height = Math.round(h * d); ctx.setTransform(d, 0, 0, d, 0, 0); };
    size();
    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now; t += dt;
      lv += (live.current.level - lv) * 0.14; warm += ((live.current.speaker === 'buyer' ? 1 : 0) - warm) * 0.06;
      ctx.clearRect(0, 0, w, h); ctx.globalCompositeOperation = 'lighter';
      const R = Math.min(w, h) * 0.4; const cx = w / 2, cy = h / 2; const ry = t * 0.16, rx = 0.34 + Math.sin(t * 0.21) * 0.06; const cyR = Math.cos(ry), syR = Math.sin(ry), cxR = Math.cos(rx), sxR = Math.sin(rx);
      const amp = 0.018 + lv * 0.2;
      for (let i = 0; i < N; i++) {
        const x0 = pts[i * 3], y0 = pts[i * 3 + 1], z0 = pts[i * 3 + 2];
        const n = Math.sin(x0 * 3.1 + t * 1.3) * Math.cos(y0 * 4.2 - t * 0.9) + Math.sin(z0 * 5.3 + t * 1.7 + y0 * 2) * 0.6;
        const band = Math.exp(-Math.pow(y0 * 2.2, 2)); // the equator moves most: a waveform wrapped around the sphere
        const rr = 1 + n * amp * (0.35 + band);
        let x = x0 * rr, y = y0 * rr, z = z0 * rr;
        const x1 = x * cyR + z * syR; z = -x * syR + z * cyR; x = x1; const y1 = y * cxR - z * sxR; z = y * sxR + z * cxR; y = y1;
        const depth = (z + 1.3) / 2.6; const p = 1 / (1.9 - z * 0.42); const sx = cx + x * R * p * 1.9, sy = cy + y * R * p * 1.9; const s = 0.45 + depth * 1.25;
        const a = 0.12 + depth * 0.75;
        const r = Math.round(124 + (255 - 124) * warm * 0.9 + depth * 70 * (1 - warm)), gg = Math.round(92 + (206 - 92) * warm + depth * 60 * (1 - warm)), b = Math.round(255 - 110 * warm);
        ctx.fillStyle = `rgba(${Math.min(255, r)},${Math.min(255, gg)},${b},${a.toFixed(3)})`; ctx.fillRect(sx - s / 2, sy - s / 2, s, s);
      }
      // The waveform wrapped around the sphere: latitude lines that ripple with the voice.
      ctx.lineWidth = 1; const SEG = 96;
      for (let k = -3; k <= 3; k++) {
        const yy = k * 0.13; const rad = Math.sqrt(1 - yy * yy) * 1.045; let px = 0, py = 0, pz = 0;
        for (let j = 0; j <= SEG; j++) {
          const th = (j / SEG) * Math.PI * 2; const wv = Math.sin(th * 9 + t * 3 + k) * Math.sin(th * 2 - t * 1.1) * (0.012 + lv * 0.16) * (1 - Math.abs(k) / 5);
          let x = Math.cos(th) * rad, y = yy + wv, z = Math.sin(th) * rad;
          const x1 = x * cyR + z * syR; z = -x * syR + z * cyR; x = x1; const y1 = y * cxR - z * sxR; z = y * sxR + z * cxR; y = y1;
          const p = 1 / (1.9 - z * 0.42); const sx = cx + x * R * p * 1.9, sy = cy + y * R * p * 1.9;
          if (j > 0) { const d = ((z + pz) / 2 + 1.1) / 2.2; ctx.strokeStyle = `rgba(${Math.round(190 + 60 * warm)},${Math.round(175 + 40 * warm)},${Math.round(255 - 90 * warm)},${(0.05 + d * d * (0.4 + lv * 0.4) * (1 - Math.abs(k) / 6)).toFixed(3)})`; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(sx, sy); ctx.stroke(); }
          px = sx; py = sy; pz = z;
        }
      }
      ctx.globalCompositeOperation = 'source-over';
      running = !reduced && active; if (running) raf = requestAnimationFrame(draw);
    };
    // A resize clears the canvas; when the loop is not running (reduced motion or off-screen) repaint one frame.
    const ro = new ResizeObserver(() => { size(); if (!running) draw(performance.now()); }); ro.observe(cv);
    raf = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); };
  }, [active, reduced]);
  return <canvas ref={ref} className={className} aria-hidden="true" />;
}
