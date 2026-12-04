"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type * as Three from "three";
import { ArrowUpCircle, Compass, Maximize, Minimize, Minus, Pause, Play, Plus, RotateCcw } from "lucide-react";
import { ROOM_INDEX, ROOMS, panoSrc } from "@/scene/content";
import { useScene } from "@/scene/store";
import { NavigationDiagram } from "./NavigationDiagram";

const DEG = Math.PI / 180;
const FOV_MIN = 32;
const FOV_MAX = 100;
const FOV_HOME = 78;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
/** Shortest signed angle from a to b, in degrees. */
const turn = (a: number, b: number) => ((((b - a) % 360) + 540) % 360) - 180;

const VERT = "varying vec2 p;void main(){p=position.xy;gl_Position=vec4(position.xy,0.,1.);}";
/**
 * A true spherical viewer: every screen pixel is turned into a view ray and looked up in a
 * 2:1 equirectangular panorama. Two panoramas, each with its own camera, are blended so a
 * lighting change keeps the viewing direction and a room change dissolves between rooms.
 */
const FRAG = `precision highp float;
uniform sampler2D tA,tB;uniform float k;uniform vec3 vA,vB;uniform vec2 asp;varying vec2 p;
vec3 ray(vec3 v){float cy=cos(v.x),sy=sin(v.x),cp=cos(v.y),sp=sin(v.y);
  vec3 f=vec3(sy*cp,sp,-cy*cp);vec3 r=vec3(cy,0.,sy);vec3 u=cross(r,f);
  return normalize(f+p.x*v.z*asp.x*r+p.y*v.z*asp.y*u);}
vec3 look(sampler2D t,vec3 d){return texture2D(t,vec2(atan(d.x,-d.z)/6.28318530718+.5,asin(clamp(d.y,-1.,1.))/3.14159265359+.5)).rgb;}
void main(){vec3 b=look(tB,ray(vB));if(k<.999){b=mix(look(tA,ray(vA)),b,k);}gl_FragColor=vec4(b,1.);}`;

interface View {
  yaw: number;
  pitch: number;
  fov: number;
}
type Orient = DeviceOrientationEvent & { webkitCompassHeading?: number };

/** Horizontal and vertical scale of the view frustum for the current aspect ratio. */
function frustum(w: number, h: number): [number, number] {
  const a = w / h;
  return a >= 1 ? [a, 1] : [0.72, 0.72 / a];
}

export function PanoramaViewer({ active }: { active: boolean }) {
  const room = useScene((s) => s.room);
  const roomYaw = useScene((s) => s.roomYaw);
  const time = useScene((s) => s.timeOfDay);
  const variant = useScene((s) => s.variant);
  const immersive = useScene((s) => s.immersive);
  const setImmersive = useScene((s) => s.setImmersive);
  const setRoom = useScene((s) => s.setRoom);

  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const hotRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "unsupported">("loading");
  const [auto, setAuto] = useState(false);
  const [motion, setMotion] = useState<"off" | "on" | "denied">("off");
  const [canMotion, setCanMotion] = useState(false);
  const [hint, setHint] = useState(true);

  /** Everything the render loop needs; kept out of React state so dragging never re-renders. */
  const eng = useRef({
    view: { yaw: ROOMS[room].yaw, pitch: 0, fov: FOV_HOME } as View,
    from: { yaw: 0, pitch: 0, fov: FOV_HOME } as View,
    vel: { yaw: 0, pitch: 0 },
    k: 1,
    fade: null as null | { t0: number; dur: number },
    anim: null as null | { t0: number; dur: number; a: View; b: View; done?: () => void },
    auto: false,
    dirty: true,
    room: -1,
    url: "",
    busy: false,
    three: null as null | typeof Three,
    renderer: null as null | Three.WebGLRenderer,
    uniforms: null as null | Record<string, { value: unknown }>,
    cache: new Map<string, Three.Texture>(),
    small: true,
  });

  const flyTo = useCallback((b: Partial<View>, dur = 600, done?: () => void) => {
    const e = eng.current;
    const a = { ...e.view };
    const target = { yaw: b.yaw === undefined ? a.yaw : a.yaw + turn(a.yaw, b.yaw), pitch: b.pitch ?? a.pitch, fov: b.fov ?? a.fov };
    e.vel.yaw = e.vel.pitch = 0;
    e.anim = { t0: performance.now(), dur, a, b: target, done };
    e.dirty = true;
  }, []);

  // ---- engine: renderer, render loop, pointer / wheel / keyboard input ----
  useEffect(() => {
    const canvas = canvasRef.current!;
    const wrap = wrapRef.current!;
    const e = eng.current;
    let raf = 0;
    let dead = false;
    let cleanup = () => {};

    (async () => {
      const THREE = await import("three");
      if (dead) return;
      let renderer: Three.WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance" });
      } catch {
        setStatus("unsupported");
        return;
      }
      const gl = renderer.getContext();
      e.small = useScene.getState().variant === "mobile" || gl.getParameter(gl.MAX_TEXTURE_SIZE) < 4096;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      const uniforms = {
        tA: { value: null as Three.Texture | null },
        tB: { value: null as Three.Texture | null },
        k: { value: 1 },
        vA: { value: new THREE.Vector3() },
        vB: { value: new THREE.Vector3() },
        asp: { value: new THREE.Vector2(1, 1) },
      };
      const scene = new THREE.Scene();
      const tri = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms, vertexShader: VERT, fragmentShader: FRAG, depthTest: false, depthWrite: false }));
      tri.frustumCulled = false;
      scene.add(tri);
      const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
      e.three = THREE;
      e.renderer = renderer;
      e.uniforms = uniforms;

      const size = () => {
        const w = wrap.clientWidth;
        const h = wrap.clientHeight;
        if (!w || !h) return;
        renderer.setSize(w, h, false);
        const [ax, ay] = frustum(w, h);
        uniforms.asp.value.set(ax, ay);
        e.dirty = true;
      };
      const ro = new ResizeObserver(size);
      ro.observe(wrap);
      size();

      const placeHotspots = () => {
        const box = hotRef.current;
        if (!box) return;
        const w = wrap.clientWidth;
        const h = wrap.clientHeight;
        const [ax, ay] = frustum(w, h);
        const v = e.view;
        const t = Math.tan((v.fov * DEG) / 2);
        const cy = Math.cos(v.yaw * DEG), sy = Math.sin(v.yaw * DEG), cp = Math.cos(v.pitch * DEG), sp = Math.sin(v.pitch * DEG);
        const f = [sy * cp, sp, -cy * cp];
        const r = [cy, 0, sy];
        const u = [-sy * sp, cp, cy * sp];
        for (const el of Array.from(box.children) as HTMLElement[]) {
          const hy = Number(el.dataset.yaw) * DEG;
          const hp = Number(el.dataset.pitch) * DEG;
          const d = [Math.sin(hy) * Math.cos(hp), Math.sin(hp), -Math.cos(hy) * Math.cos(hp)];
          const z = d[0] * f[0] + d[1] * f[1] + d[2] * f[2];
          const x = (d[0] * r[0] + d[2] * r[2]) / z / (t * ax);
          const y = (d[0] * u[0] + d[1] * u[1] + d[2] * u[2]) / z / (t * ay);
          const on = z > 0.15 && Math.abs(x) < 1.15 && Math.abs(y) < 1.15 && e.k > 0.6 && !e.busy;
          el.style.visibility = on ? "visible" : "hidden";
          if (on) el.style.transform = `translate(${((x + 1) / 2) * w}px, ${((1 - y) / 2) * h}px) translate(-50%, -50%)`;
        }
      };

      const frame = (now: number) => {
        raf = requestAnimationFrame(frame);
        const v = e.view;
        if (e.anim) {
          const q = clamp((now - e.anim.t0) / e.anim.dur, 0, 1);
          const m = ease(q);
          v.yaw = e.anim.a.yaw + (e.anim.b.yaw - e.anim.a.yaw) * m;
          v.pitch = e.anim.a.pitch + (e.anim.b.pitch - e.anim.a.pitch) * m;
          v.fov = e.anim.a.fov + (e.anim.b.fov - e.anim.a.fov) * m;
          e.dirty = true;
          if (q >= 1) {
            const done = e.anim.done;
            e.anim = null;
            done?.();
          }
        } else if (!drag.on) {
          if (Math.abs(e.vel.yaw) > 0.002 || Math.abs(e.vel.pitch) > 0.002) {
            v.yaw += e.vel.yaw;
            v.pitch = clamp(v.pitch + e.vel.pitch, -85, 85);
            e.vel.yaw *= 0.93;
            e.vel.pitch *= 0.93;
            e.dirty = true;
          } else if (e.auto) {
            v.yaw += 0.05;
            e.dirty = true;
          }
        }
        if (e.fade) {
          const q = clamp((now - e.fade.t0) / e.fade.dur, 0, 1);
          e.k = ease(q);
          if (q >= 1) e.fade = null;
          e.dirty = true;
        }
        if (!e.dirty || !uniforms.tB.value) return;
        e.dirty = false;
        uniforms.k.value = e.k;
        uniforms.vB.value.set(v.yaw * DEG, v.pitch * DEG, Math.tan((v.fov * DEG) / 2));
        uniforms.vA.value.set(e.from.yaw * DEG, e.from.pitch * DEG, Math.tan((e.from.fov * DEG) / 2));
        renderer.render(scene, cam);
        placeHotspots();
        const yawN = ((v.yaw % 360) + 360) % 360;
        wrap.dataset.yaw = yawN.toFixed(1);
        wrap.dataset.pitch = v.pitch.toFixed(1);
        wrap.dataset.fov = v.fov.toFixed(1);
        document.getElementById("pano-cone")?.setAttribute("data-yaw", yawN.toFixed(0));
        const cone = document.getElementById("pano-cone");
        if (cone) cone.style.transform = `rotate(${yawN + Number(cone.dataset.rot || 0)}deg)`;
      };

      // pointer: one finger / mouse drags, two fingers pinch
      const pts = new Map<number, { x: number; y: number }>();
      const drag = { on: false, pinch: 0, fov: 0 };
      const perPx = () => {
        const [ax] = frustum(wrap.clientWidth, wrap.clientHeight);
        return (2 * Math.atan(Math.tan((e.view.fov * DEG) / 2) * ax)) / DEG / wrap.clientWidth;
      };
      const down = (ev: PointerEvent) => {
        if (e.busy) return;
        // A primary pointer going down means no other finger is on the glass: drop anything stale.
        if (ev.isPrimary) pts.clear();
        canvas.setPointerCapture(ev.pointerId);
        pts.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
        drag.on = true;
        e.anim = null;
        e.vel.yaw = e.vel.pitch = 0;
        setHint(false);
        if (pts.size === 2) {
          const [a, b] = Array.from(pts.values());
          drag.pinch = Math.hypot(a.x - b.x, a.y - b.y);
          drag.fov = e.view.fov;
        }
      };
      const move = (ev: PointerEvent) => {
        const p = pts.get(ev.pointerId);
        if (!p) return;
        const dx = ev.clientX - p.x;
        const dy = ev.clientY - p.y;
        p.x = ev.clientX;
        p.y = ev.clientY;
        if (pts.size === 2) {
          const [a, b] = Array.from(pts.values());
          const dist = Math.hypot(a.x - b.x, a.y - b.y);
          if (drag.pinch > 0) e.view.fov = clamp((drag.fov * drag.pinch) / dist, FOV_MIN, FOV_MAX);
        } else {
          const s = perPx();
          e.vel.yaw = -dx * s;
          e.vel.pitch = dy * s;
          e.view.yaw += e.vel.yaw;
          e.view.pitch = clamp(e.view.pitch + e.vel.pitch, -85, 85);
        }
        e.dirty = true;
      };
      const up = (ev: PointerEvent) => {
        pts.delete(ev.pointerId);
        drag.pinch = 0;
        if (pts.size === 0) drag.on = false;
      };
      const wheel = (ev: WheelEvent) => {
        ev.preventDefault();
        e.view.fov = clamp(e.view.fov * Math.exp(ev.deltaY * 0.0012), FOV_MIN, FOV_MAX);
        e.dirty = true;
        setHint(false);
      };
      const key = (ev: KeyboardEvent) => {
        const step = e.view.fov / 8;
        const map: Record<string, () => void> = {
          ArrowLeft: () => (e.view.yaw -= step),
          ArrowRight: () => (e.view.yaw += step),
          ArrowUp: () => (e.view.pitch = clamp(e.view.pitch + step, -85, 85)),
          ArrowDown: () => (e.view.pitch = clamp(e.view.pitch - step, -85, 85)),
          "+": () => (e.view.fov = clamp(e.view.fov - 6, FOV_MIN, FOV_MAX)),
          "=": () => (e.view.fov = clamp(e.view.fov - 6, FOV_MIN, FOV_MAX)),
          "-": () => (e.view.fov = clamp(e.view.fov + 6, FOV_MIN, FOV_MAX)),
        };
        if (!map[ev.key]) return;
        ev.preventDefault();
        ev.stopPropagation();
        map[ev.key]();
        e.dirty = true;
      };
      canvas.addEventListener("pointerdown", down);
      canvas.addEventListener("pointermove", move);
      canvas.addEventListener("pointerup", up);
      canvas.addEventListener("pointercancel", up);
      canvas.addEventListener("lostpointercapture", up);
      canvas.addEventListener("wheel", wheel, { passive: false });
      canvas.addEventListener("keydown", key);
      raf = requestAnimationFrame(frame);
      window.dispatchEvent(new Event("pano-engine"));
      cleanup = () => {
        ro.disconnect();
        canvas.removeEventListener("pointerdown", down);
        canvas.removeEventListener("pointermove", move);
        canvas.removeEventListener("pointerup", up);
        canvas.removeEventListener("pointercancel", up);
        canvas.removeEventListener("lostpointercapture", up);
        canvas.removeEventListener("wheel", wheel);
        canvas.removeEventListener("keydown", key);
        e.cache.forEach((t) => t.dispose());
        e.cache.clear();
        tri.geometry.dispose();
        (tri.material as Three.Material).dispose();
        renderer.dispose();
        e.renderer = null;
        e.uniforms = null;
      };
    })();
    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      cleanup();
    };
  }, []);

  // ---- load the panorama for the current room and lighting, then blend to it ----
  const [engineUp, setEngineUp] = useState(false);
  useEffect(() => {
    const on = () => setEngineUp(true);
    window.addEventListener("pano-engine", on);
    if (eng.current.renderer) on();
    return () => window.removeEventListener("pano-engine", on);
  }, []);

  useEffect(() => {
    const e = eng.current;
    if (!engineUp || !e.three || !e.uniforms) return;
    const THREE = e.three;
    const r = ROOMS[room];
    const url = panoSrc(r.id, time, e.small);
    if (url === e.url) {
      e.busy = false;
      return;
    }
    let stale = false;
    setStatus("loading");
    const get = (u: string) =>
      new Promise<Three.Texture>((res, rej) => {
        const hit = e.cache.get(u);
        if (hit) return res(hit);
        new THREE.TextureLoader().load(
          u,
          (t) => {
            t.colorSpace = THREE.NoColorSpace;
            t.generateMipmaps = false;
            t.minFilter = t.magFilter = THREE.LinearFilter;
            t.wrapS = THREE.RepeatWrapping;
            e.renderer?.initTexture(t);
            e.cache.set(u, t);
            res(t);
          },
          undefined,
          rej,
        );
      });
    get(url)
      .then((tex) => {
        if (stale || !e.uniforms) return;
        const u = e.uniforms;
        const roomChanged = e.room !== room;
        const first = !u.tB.value;
        u.tA.value = u.tB.value ?? tex;
        u.tB.value = tex;
        e.from = { ...e.view };
        if (roomChanged) {
          e.anim = null;
          e.vel.yaw = e.vel.pitch = 0;
          const yaw = useScene.getState().roomYaw ?? r.yaw;
          e.view = { yaw, pitch: 0, fov: first ? FOV_HOME : FOV_HOME * 0.82 };
          if (!first) e.anim = { t0: performance.now(), dur: 900, a: { ...e.view }, b: { yaw, pitch: 0, fov: FOV_HOME } };
        }
        e.k = first ? 1 : 0;
        e.fade = first ? null : { t0: performance.now(), dur: roomChanged ? 800 : 1100 };
        e.room = room;
        e.url = url;
        e.busy = false;
        e.dirty = true;
        setStatus("ready");
        // keep GPU memory bounded: only the two blended panoramas plus a couple of recent ones stay uploaded
        const keep = e.small ? 4 : 3;
        const keys = Array.from(e.cache.keys());
        for (const kUrl of keys.slice(0, Math.max(0, keys.length - keep))) {
          const t = e.cache.get(kUrl)!;
          if (t !== u.tA.value && t !== u.tB.value) {
            t.dispose();
            e.cache.delete(kUrl);
          }
        }
        // warm the browser cache for the rooms one click away
        for (const h of r.hotspots) new Image().src = panoSrc(h.to, time, e.small);
      })
      .catch(() => {
        if (!stale) setStatus("ready");
        e.busy = false;
      });
    return () => {
      stale = true;
    };
  }, [room, time, engineUp, roomYaw]);

  // ---- controls ----
  useEffect(() => {
    eng.current.auto = auto;
  }, [auto]);
  useEffect(() => {
    setCanMotion(typeof window !== "undefined" && "DeviceOrientationEvent" in window && navigator.maxTouchPoints > 0);
  }, []);
  useEffect(() => {
    if (motion !== "on") return;
    let base: { a: number; yaw: number } | null = null;
    const on = (ev: Orient) => {
      if (ev.alpha == null || ev.beta == null) return;
      const e = eng.current;
      if (!base) base = { a: ev.alpha, yaw: e.view.yaw };
      e.view.yaw = base.yaw - turn(base.a, ev.alpha);
      e.view.pitch = clamp(ev.beta - 90, -85, 85);
      e.dirty = true;
    };
    window.addEventListener("deviceorientation", on as EventListener);
    return () => window.removeEventListener("deviceorientation", on as EventListener);
  }, [motion]);
  useEffect(() => {
    const onFs = () => {
      if (!document.fullscreenElement) setImmersive(false);
    };
    document.addEventListener("fullscreenchange", onFs);
    return () => document.removeEventListener("fullscreenchange", onFs);
  }, [setImmersive]);
  useEffect(() => {
    if (!immersive && typeof document !== "undefined" && document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
  }, [immersive]);

  const zoom = (d: number) => flyTo({ fov: clamp(eng.current.view.fov + d, FOV_MIN, FOV_MAX) }, 260);
  const reset = () => {
    setAuto(false);
    flyTo({ yaw: ROOMS[room].yaw, pitch: 0, fov: FOV_HOME }, 700);
  };
  const toggleFull = () => {
    const next = !immersive;
    setImmersive(next);
    const stage = document.getElementById("stage");
    if (next) stage?.requestFullscreen?.().catch(() => {});
  };
  const toggleMotion = async () => {
    if (motion === "on") return setMotion("off");
    const D = DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<string> };
    try {
      const ok = D.requestPermission ? (await D.requestPermission()) === "granted" : true;
      setMotion(ok ? "on" : "denied");
    } catch {
      setMotion("denied");
    }
  };
  /** Look at the doorway, move towards it, then dissolve into the next room facing away from the door. */
  const enter = (to: string, yaw: number, pitch: number) => {
    const e = eng.current;
    if (e.busy) return;
    e.busy = true;
    setAuto(false);
    setHint(false);
    const i = ROOM_INDEX[to];
    const backDoor = ROOMS[i].hotspots.find((h) => h.to === ROOMS[room].id);
    new Image().src = panoSrc(to, time, e.small);
    // The move-in animation normally triggers the room change; the timer guarantees it if the animation is interrupted.
    let gone = false;
    const go = () => {
      if (gone) return;
      gone = true;
      setRoom(i, backDoor ? backDoor.yaw + 180 : null);
    };
    flyTo({ yaw, pitch, fov: 46 }, 650, go);
    window.setTimeout(go, 1500);
  };

  const r = ROOMS[room];
  const ctl = "glass flex h-11 w-11 items-center justify-center rounded-full text-white";
  return (
    <div
      ref={wrapRef}
      id="pano"
      data-scrollable
      data-room={r.id}
      data-time={time}
      data-status={status}
      data-size={variant}
      aria-hidden={!active}
      inert={!active}
      className={`absolute inset-0 transition-opacity duration-[900ms] ${active ? "opacity-100" : "pointer-events-none opacity-0"}`}
    >
      <canvas
        ref={canvasRef}
        tabIndex={active ? 0 : -1}
        role="application"
        aria-label={`360 degree view of the ${r.name}. Drag, swipe or use the arrow keys to look around; pinch, scroll or use plus and minus to zoom.`}
        className="absolute inset-0 h-full w-full cursor-grab touch-none outline-none active:cursor-grabbing"
      />
      {status === "unsupported" && (
        <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${panoSrc(r.id, time, true)})` }}>
          <p className="glass absolute left-1/2 top-1/2 w-[min(90%,26rem)] -translate-x-1/2 -translate-y-1/2 rounded-2xl p-4 text-center text-sm text-white">This browser cannot draw the 360° view (WebGL is unavailable). The panorama is shown flat instead.</p>
        </div>
      )}

      {/* doorways */}
      <div ref={hotRef} className="pointer-events-none absolute inset-0 overflow-hidden">
        {r.hotspots.map((h) => (
          <button
            key={`${r.id}-${h.to}`}
            type="button"
            data-yaw={h.yaw}
            data-pitch={h.pitch}
            data-to={h.to}
            tabIndex={active ? 0 : -1}
            onClick={() => enter(h.to, h.yaw, h.pitch)}
            aria-label={`Go to ${h.label}`}
            className="hotspot pointer-events-auto absolute left-0 top-0"
            style={{ visibility: "hidden" }}
          >
            <span className="hotspot-dot"><ArrowUpCircle size={22} strokeWidth={1.6} /></span>
            <span className="hotspot-label">{h.label}</span>
          </button>
        ))}
      </div>

      {hint && active && status === "ready" && (
        <p className="pointer-events-none absolute left-1/2 top-[38%] -translate-x-1/2 whitespace-nowrap rounded-full bg-ink/75 px-4 py-2 text-sm font-medium text-white lg:left-[calc(50%+13rem)]">Drag to look around · 360°</p>
      )}
      <div role="status" className={`pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 transition-opacity ${status === "loading" && active ? "opacity-100" : "opacity-0"}`}>
        <span className="loader" />
        <span className="sr-only">{status === "loading" ? "Loading panorama" : ""}</span>
      </div>

      {/* viewer controls */}
      <div role="toolbar" aria-label="360° view controls" className="pano-tools absolute right-3 top-[max(7.4rem,calc(env(safe-area-inset-top)+7rem))] grid grid-cols-3 gap-2 lg:bottom-6 lg:right-6 lg:top-auto lg:flex lg:flex-row">
        <button type="button" className={ctl} onClick={() => zoom(-14)} aria-label="Zoom in"><Plus size={20} strokeWidth={1.6} /></button>
        <button type="button" className={ctl} onClick={() => zoom(14)} aria-label="Zoom out"><Minus size={20} strokeWidth={1.6} /></button>
        <button type="button" className={ctl} onClick={reset} aria-label="Reset view"><RotateCcw size={18} strokeWidth={1.6} /></button>
        <button type="button" className={ctl} onClick={() => setAuto((a) => !a)} aria-pressed={auto} aria-label={auto ? "Stop auto-rotate" : "Auto-rotate"}>{auto ? <Pause size={18} strokeWidth={1.6} /> : <Play size={18} strokeWidth={1.6} />}</button>
        {canMotion && (
          <button type="button" className={ctl} onClick={toggleMotion} aria-pressed={motion === "on"} aria-label={motion === "on" ? "Stop using device motion" : "Look around by moving your device"}><Compass size={18} strokeWidth={1.6} className={motion === "on" ? "text-gold-light" : ""} /></button>
        )}
        <button type="button" className={ctl} onClick={toggleFull} aria-pressed={immersive} aria-label={immersive ? "Exit full screen" : "Full screen"}>{immersive ? <Minimize size={18} strokeWidth={1.6} /> : <Maximize size={18} strokeWidth={1.6} />}</button>
      </div>
      {motion === "denied" && <p role="alert" className="absolute left-3 top-[max(7.4rem,calc(env(safe-area-inset-top)+7rem))] max-w-[9.5rem] lg:left-auto lg:right-6 lg:top-auto lg:bottom-20 lg:max-w-[14rem] rounded-xl bg-ink/85 px-3 py-2 text-sm text-white">Motion access was not granted. Drag to look around instead.</p>}

      {/* minimap */}
      <div className={`glass absolute right-6 top-[5.6rem] hidden w-[15rem] rounded-2xl p-2.5 lg:block ${immersive ? "lg:hidden" : ""}`}>
        <NavigationDiagram current={room} onSelect={(i) => setRoom(i)} compact />
      </div>
      {active && (
        <p className={`pointer-events-none absolute left-3 rounded-full bg-ink/75 px-3 py-1 text-xs font-medium text-cream ${immersive ? "top-[max(0.75rem,env(safe-area-inset-top))]" : "top-[max(4.6rem,calc(env(safe-area-inset-top)+4.2rem))] sm:left-6 sm:top-[5.6rem] lg:left-[27.5rem] [@media(orientation:landscape)_and_(max-height:500px)]:left-auto [@media(orientation:landscape)_and_(max-height:500px)]:right-[7.5rem]"}`}>
          360° prototype<span className="max-sm:hidden"> · {r.kind === "official" ? "official visual + illustrative surround" : "illustrative concept room"}</span><span className="sm:hidden"> · {r.kind === "official" ? "part official, part illustrative" : "illustrative room"}</span>
        </p>
      )}
    </div>
  );
}
