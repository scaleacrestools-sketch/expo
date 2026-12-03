"use client";
import * as React from "react";
import { Pause, Play, RotateCcw, Languages, CheckCircle2, Info } from "lucide-react";
import { VoiceSphere } from "@/components/voice/VoiceSphere";
import { useVoicePlayer } from "@/components/voice/useVoicePlayer";
import { conversations, languages, type Conversation } from "@/data/demo-data";
import { brand } from "@/config/brand";

function fmt(t: number) {
  const m = Math.floor(t / 60), s = Math.floor(t % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export function VoicePlayer({
  conversation = conversations[0],
  sphereSize = 320,
  compact = false,
  dark = true,
}: {
  conversation?: Conversation;
  sphereSize?: number;
  compact?: boolean;
  dark?: boolean;
}) {
  const [lang, setLang] = React.useState<string>("English");
  const { state, play, pause, seek, restart, getLevel, getSpectrum } = useVoicePlayer(conversation, lang);
  const playing = state.status === "playing";
  const mode = state.status === "ended" ? "done" : playing ? (state.simulated ? "simulated" : state.speaker ?? "ai") : state.status === "paused" ? "paused" : "idle";
  const pct = state.duration ? (state.time / state.duration) * 100 : 0;
  const bars = 36;
  const [barLevels, setBarLevels] = React.useState<number[]>(() => Array(bars).fill(0.2));
  React.useEffect(() => {
    if (!playing) return;
    let raf = 0;
    const tick = () => {
      const l = getLevel();
      setBarLevels((prev) => [...prev.slice(1), 0.15 + l * 0.85]);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, getLevel]);

  const txt = dark ? "text-white" : "text-ink";
  const sub = dark ? "text-white/55" : "text-ink-2";
  const panel = dark ? "border-white/10 bg-white/[0.04]" : "border-line bg-white";

  return (
    <div className={`grid gap-6 ${compact ? "" : "lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]"} items-center`} data-testid="voice-player">
      <div className="relative mx-auto flex flex-col items-center">
        <div className="relative" style={{ width: sphereSize, height: sphereSize }}>
          <VoiceSphere size={sphereSize} mode={mode} getLevel={getLevel} getSpectrum={getSpectrum} density={compact ? 0.7 : 1} />
          <button
            type="button"
            onClick={playing ? pause : play}
            disabled={state.status === "checking"}
            aria-label={playing ? "Pause sample call" : "Play sample call"}
            data-testid="voice-play"
            className="absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-ink shadow-[0_8px_30px_rgba(101,66,245,0.35)] transition-transform duration-200 hover:scale-105 active:scale-95 disabled:opacity-60"
          >
            {playing ? <Pause size={22} /> : <Play size={22} className="ml-0.5" />}
          </button>
          {state.status === "ended" && (
            <div className={`absolute -bottom-2 left-1/2 flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 text-[12px] font-medium ${dark ? "bg-white/10 text-white" : "bg-lavender-light text-purple-deep"}`}>
              <CheckCircle2 size={14} className="text-[#7ef0a8]" /> Qualification completed
            </div>
          )}
        </div>
        {/* Speaker indicators */}
        <div className="mt-4 flex items-center gap-2 text-[12px]">
          <span className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 transition-colors ${state.speaker === "ai" ? "border-purple bg-purple/15 text-white" : dark ? "border-white/10 text-white/50" : "border-line text-ink-2"}`}>
            <span className={`h-1.5 w-1.5 rounded-full ${state.speaker === "ai" ? "bg-[#9d84ff]" : "bg-current opacity-50"}`} /> {brand.agentName} · AI Agent
          </span>
          <span className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 transition-colors ${state.speaker === "buyer" ? "border-lavender bg-lavender/15 text-white" : dark ? "border-white/10 text-white/50" : "border-line text-ink-2"}`}>
            <span className={`h-1.5 w-1.5 rounded-full ${state.speaker === "buyer" ? "bg-lavender" : "bg-current opacity-50"}`} /> Rohan · Buyer
          </span>
        </div>
      </div>

      <div className={`rounded-[14px] border p-4 sm:p-5 ${panel}`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className={`text-[13px] font-medium ${txt}`}>{conversation.label}</p>
            <p className={`t-micro ${sub}`}>Sample conversation · {brand.agentName} with Rohan Mehta</p>
          </div>
          <label className={`flex items-center gap-1.5 text-[12px] ${sub}`}>
            <Languages size={14} />
            <span className="sr-only">Language</span>
            <select
              value={lang}
              onChange={(e) => setLang(e.target.value)}
              aria-label="Audio language"
              data-testid="voice-language"
              className={`rounded-md border px-2 py-1 text-[12px] ${dark ? "border-white/10 bg-dark-2 text-white" : "border-line bg-white text-ink"}`}
            >
              {languages.map((l) => <option key={l}>{l}</option>)}
            </select>
          </label>
        </div>

        {/* Waveform */}
        <div className="mt-4 flex h-10 items-end gap-[3px]" aria-hidden>
          {barLevels.map((v, i) => (
            <span key={i} className={`flex-1 rounded-full ${dark ? "bg-[#9d84ff]" : "bg-purple"}`} style={{ height: `${Math.max(8, v * 100)}%`, opacity: 0.35 + v * 0.65, transition: "height 80ms linear" }} />
          ))}
        </div>

        {/* Seek */}
        <div className="mt-3 flex items-center gap-3">
          <span className={`t-micro tnum w-9 ${sub}`}>{fmt(state.time)}</span>
          <input
            type="range"
            min={0}
            max={state.duration || 1}
            step={0.1}
            value={state.time}
            onChange={(e) => seek(parseFloat(e.target.value))}
            aria-label="Seek"
            data-testid="voice-seek"
            className="h-1.5 w-full cursor-pointer accent-purple"
            style={{ background: `linear-gradient(90deg, #6542f5 ${pct}%, ${dark ? "rgba(255,255,255,0.12)" : "#e5e5e9"} ${pct}%)`, borderRadius: 999, appearance: "auto" }}
          />
          <span className={`t-micro tnum w-9 text-right ${sub}`}>{fmt(state.duration)}</span>
        </div>

        <div className="mt-3 flex items-center gap-2">
          <button type="button" onClick={playing ? pause : play} disabled={state.status === "checking"} className={`flex h-9 items-center gap-1.5 rounded-[8px] px-3 text-[13px] font-medium ${dark ? "bg-white text-ink" : "bg-ink text-white"}`} data-testid="voice-toggle">
            {playing ? <><Pause size={14} /> Pause</> : <><Play size={14} /> {state.status === "ended" ? "Play again" : "Play"}</>}
          </button>
          <button type="button" onClick={restart} aria-label="Restart" className={`flex h-9 items-center gap-1.5 rounded-[8px] border px-3 text-[13px] ${dark ? "border-white/10 text-white/80 hover:bg-white/5" : "border-line text-ink-2 hover:bg-app"}`} data-testid="voice-restart">
            <RotateCcw size={14} /> Restart
          </button>
          <span className={`ml-auto rounded-full px-2 py-0.5 text-[11px] font-medium ${state.simulated ? "bg-amber-400/15 text-amber-300" : dark ? "bg-white/10 text-white/70" : "bg-app text-ink-2"}`} data-testid="voice-mode">
            {state.status === "checking" ? "Checking audio…" : state.simulated ? "Simulated transcript playback" : "Audio"}
          </span>
        </div>

        {state.simulated && (
          <p className={`mt-3 flex items-start gap-2 rounded-md border px-3 py-2 text-[12px] ${dark ? "border-amber-400/20 bg-amber-400/[0.06] text-amber-200/90" : "border-amber-200 bg-amber-50 text-amber-800"}`} data-testid="voice-fallback">
            <Info size={14} className="mt-0.5 shrink-0" />
            <span>Demo audio for this language is not bundled in this preview. Playback below is a timed transcript simulation and the sphere motion is scripted, not audio-reactive.</span>
          </p>
        )}

        {/* Transcript */}
        <ol className="mt-4 space-y-2" data-testid="voice-transcript">
          {conversation.lines.map((l, i) => {
            const active = state.activeLine === i;
            const done = state.time >= l.end;
            return (
              <li key={i} className={`flex gap-2.5 rounded-[10px] px-3 py-2 text-[13.5px] leading-snug transition-colors duration-300 ${active ? (dark ? "bg-white/[0.08]" : "bg-lavender-light") : ""} ${!active && !done ? (dark ? "text-white/45" : "text-ink-3") : txt}`} aria-current={active ? "true" : undefined}>
                <span className={`mt-0.5 shrink-0 text-[11px] font-semibold uppercase tracking-wide ${l.speaker === "ai" ? "text-[#9d84ff]" : dark ? "text-lavender" : "text-ink-2"}`}>{l.speaker === "ai" ? "AI" : "Buyer"}</span>
                <span>{l.text}</span>
              </li>
            );
          })}
        </ol>
        <div className={`mt-4 flex items-center gap-2 border-t pt-3 text-[13px] ${dark ? "border-white/10" : "border-line"}`}>
          <span className={`t-micro uppercase tracking-wide ${sub}`}>Outcome</span>
          <span className={`flex items-center gap-1.5 ${txt}`}><CheckCircle2 size={14} className="text-success" /> {conversation.outcome}</span>
        </div>
      </div>
    </div>
  );
}
