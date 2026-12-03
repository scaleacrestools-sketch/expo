"use client";
import * as React from "react";
import type { Conversation } from "@/data/demo-data";
import { brand } from "@/config/brand";

export type PlayerState = {
  status: "checking" | "ready" | "playing" | "paused" | "ended" | "unavailable";
  simulated: boolean;
  time: number;
  duration: number;
  activeLine: number;
  speaker: "ai" | "buyer" | null;
};

/**
 * Audio player hook. When a real audio file exists it is driven by an HTMLAudioElement with a
 * Web Audio analyser (real amplitude/spectrum). When no audio file is bundled, the player exposes
 * a clearly labelled *simulated transcript playback* (timer-driven, no audio, scripted level).
 */
export function useVoicePlayer(conv: Conversation, language: string) {
  const [state, setState] = React.useState<PlayerState>({ status: "checking", simulated: false, time: 0, duration: conv.duration, activeLine: -1, speaker: null });
  const audioRef = React.useRef<HTMLAudioElement | null>(null);
  const ctxRef = React.useRef<AudioContext | null>(null);
  const analyserRef = React.useRef<AnalyserNode | null>(null);
  const dataRef = React.useRef<Uint8Array | null>(null);
  const specRef = React.useRef<Float32Array | null>(null);
  const simRef = React.useRef<{ start: number; offset: number; raf: number } | null>(null);
  const url = `${brand.audio.basePath}/${conv.audio[language] ?? conv.audio.English}`;

  const lineAt = React.useCallback((t: number) => conv.lines.findIndex((l) => t >= l.start && t < l.end), [conv]);

  // Probe file availability
  React.useEffect(() => {
    let alive = true;
    stopAll();
    setState({ status: "checking", simulated: false, time: 0, duration: conv.duration, activeLine: -1, speaker: null });
    fetch(url, { method: "HEAD" })
      .then((r) => {
        if (!alive) return;
        const ok = r.ok && /audio|octet|mpeg/.test(r.headers.get("content-type") ?? "");
        if (ok) {
          const a = new Audio(url);
          a.preload = "metadata";
          a.crossOrigin = "anonymous";
          audioRef.current = a;
          a.addEventListener("loadedmetadata", () => alive && setState((s) => ({ ...s, duration: a.duration || s.duration })));
          a.addEventListener("timeupdate", () => alive && setState((s) => ({ ...s, time: a.currentTime, activeLine: lineAt(a.currentTime), speaker: speakerAt(a.currentTime) })));
          a.addEventListener("ended", () => alive && setState((s) => ({ ...s, status: "ended", speaker: null, time: s.duration })));
          setState((s) => ({ ...s, status: "ready", simulated: false }));
        } else {
          setState((s) => ({ ...s, status: "unavailable", simulated: true }));
        }
      })
      .catch(() => alive && setState((s) => ({ ...s, status: "unavailable", simulated: true })));
    return () => { alive = false; stopAll(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url]);

  function speakerAt(t: number) {
    const i = conv.lines.findIndex((l) => t >= l.start && t < l.end);
    return i >= 0 ? conv.lines[i].speaker : null;
  }

  function stopAll() {
    if (audioRef.current) { audioRef.current.pause(); audioRef.current.src = ""; audioRef.current = null; }
    if (simRef.current) { cancelAnimationFrame(simRef.current.raf); simRef.current = null; }
  }

  function ensureAnalyser() {
    const a = audioRef.current;
    if (!a || analyserRef.current) return;
    try {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = ctxRef.current ?? new AC();
      ctxRef.current = ctx;
      const src = ctx.createMediaElementSource(a);
      const an = ctx.createAnalyser();
      an.fftSize = 256;
      an.smoothingTimeConstant = 0.8;
      src.connect(an);
      an.connect(ctx.destination);
      analyserRef.current = an;
      dataRef.current = new Uint8Array(an.frequencyBinCount);
      specRef.current = new Float32Array(an.frequencyBinCount);
    } catch { /* analyser unavailable; playback still works */ }
  }

  const simTick = React.useCallback(() => {
    const s = simRef.current;
    if (!s) return;
    const t = s.offset + (performance.now() - s.start) / 1000;
    if (t >= conv.duration) {
      simRef.current = null;
      setState((st) => ({ ...st, status: "ended", time: conv.duration, speaker: null, activeLine: -1 }));
      return;
    }
    setState((st) => ({ ...st, time: t, activeLine: lineAt(t), speaker: speakerAt(t) }));
    s.raf = requestAnimationFrame(simTick);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conv]);

  const play = React.useCallback(() => {
    if (state.simulated) {
      const offset = state.status === "ended" ? 0 : state.time;
      simRef.current = { start: performance.now(), offset, raf: 0 };
      setState((s) => ({ ...s, status: "playing" }));
      simRef.current.raf = requestAnimationFrame(simTick);
      return;
    }
    const a = audioRef.current;
    if (!a) return;
    ensureAnalyser();
    ctxRef.current?.resume();
    if (state.status === "ended") a.currentTime = 0;
    a.play().then(() => setState((s) => ({ ...s, status: "playing" }))).catch(() => setState((s) => ({ ...s, status: "unavailable", simulated: true })));
  }, [state.simulated, state.status, state.time, simTick]);

  const pause = React.useCallback(() => {
    if (state.simulated) {
      if (simRef.current) cancelAnimationFrame(simRef.current.raf);
      simRef.current = null;
      setState((s) => ({ ...s, status: "paused", speaker: null }));
      return;
    }
    audioRef.current?.pause();
    setState((s) => ({ ...s, status: "paused", speaker: null }));
  }, [state.simulated]);

  const seek = React.useCallback((t: number) => {
    const clamped = Math.max(0, Math.min(t, state.duration));
    if (state.simulated) {
      if (simRef.current) simRef.current = { start: performance.now(), offset: clamped, raf: simRef.current.raf };
      setState((s) => ({ ...s, time: clamped, activeLine: lineAt(clamped), status: s.status === "ended" ? "paused" : s.status }));
      return;
    }
    const a = audioRef.current;
    if (a) { a.currentTime = clamped; setState((s) => ({ ...s, time: clamped, activeLine: lineAt(clamped), status: s.status === "ended" ? "paused" : s.status })); }
  }, [state.simulated, state.duration, lineAt]);

  const restart = React.useCallback(() => {
    seek(0);
    if (state.status !== "playing") play();
  }, [seek, play, state.status]);

  const getLevel = React.useCallback(() => {
    if (state.simulated) {
      // Scripted, clearly-labelled level for simulated mode (not audio-reactive)
      if (!simRef.current) return 0;
      const t = performance.now() / 1000;
      return 0.35 + 0.3 * Math.abs(Math.sin(t * 5.1)) * Math.abs(Math.sin(t * 1.7));
    }
    const an = analyserRef.current, d = dataRef.current;
    if (!an || !d) return 0;
    an.getByteTimeDomainData(d as Uint8Array<ArrayBuffer>);
    let sum = 0;
    for (let i = 0; i < d.length; i++) { const v = (d[i] - 128) / 128; sum += v * v; }
    return Math.min(1, Math.sqrt(sum / d.length) * 3.2);
  }, [state.simulated]);

  const getSpectrum = React.useCallback(() => {
    if (state.simulated) return null;
    const an = analyserRef.current, d = dataRef.current, f = specRef.current;
    if (!an || !d || !f) return null;
    an.getByteFrequencyData(d as Uint8Array<ArrayBuffer>);
    for (let i = 0; i < d.length; i++) f[i] = d[i] / 255;
    return f;
  }, [state.simulated]);

  return { state, play, pause, seek, restart, getLevel, getSpectrum, url };
}
