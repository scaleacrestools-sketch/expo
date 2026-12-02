import { useCallback, useEffect, useRef, useState } from 'react';
import { voice } from '../data/content';
import timings from '../data/audio-timings.json';

export type Lang = 'en' | 'hinglish' | 'hi';
type Timing = { src: string; duration: number; segments: { start: number; end: number }[]; peaks: number[] };
const T = timings as Record<string, Timing>;
export const LANGS: { id: Lang; label: string; htmlLang: string }[] = [
  { id: 'en', label: 'English', htmlLang: 'en-IN' },
  { id: 'hinglish', label: 'Hinglish', htmlLang: 'hi-Latn' },
  { id: 'hi', label: 'हिन्दी', htmlLang: 'hi' },
];

/** What each sample call captures, and after how many transcript lines (demonstration data). */
export const captured: Record<string, { k: string; v: string; after: number }[]> = {
  qualification: [{ k: 'Configuration', v: '3 BHK', after: 2 }, { k: 'Budget', v: '₹2 Crore', after: 4 }, { k: 'Location', v: '', after: 99 }, { k: 'Timeline', v: '', after: 99 }],
  'site-visit': [{ k: 'Visit interest', v: 'Yes', after: 2 }, { k: 'Day', v: 'Saturday', after: 2 }, { k: 'Time', v: '11:00 AM', after: 4 }, { k: 'Confirmation', v: '', after: 99 }],
  reactivation: [{ k: 'Still looking', v: 'Yes', after: 2 }, { k: 'Asked for', v: 'Project details', after: 2 }, { k: 'Follow-up', v: 'WhatsApp brochure', after: 4 }, { k: 'Site visit', v: '', after: 99 }],
  'follow-up': [{ k: 'Reached', v: 'Yes', after: 2 }, { k: 'Asked for', v: 'Starting price', after: 2 }, { k: 'Next step', v: 'Share approved details', after: 3 }, { k: 'Budget', v: '', after: 99 }],
};

export const fmtTime = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

/**
 * One sample call (real licensed recordings, see README). Two modes:
 *  - `preview`: a SILENT visual walk-through of the same timings, so the hero is alive without autoplaying sound.
 *  - audio: starts only when the visitor presses play. `level` (0–1) is the live loudness from a Web Audio analyser,
 *    so the orb and bars respond to the actual audio.
 */
export function useVoiceSample(active: boolean, reduced: boolean) {
  const [scenario, setScenario] = useState(0);
  const [lang, setLang] = useState<Lang>('en');
  const [playing, setPlaying] = useState(false);
  const [touched, setTouched] = useState(false);   // visitor has used the player → stop the silent preview
  const [time, setTime] = useState(0);
  const [ended, setEnded] = useState(false);
  const [level, setLevel] = useState(0);
  const audio = useRef<HTMLAudioElement | null>(null);
  const analyser = useRef<AnalyserNode | null>(null);
  const resume = useRef(false); // start the newly chosen sample (a choice is a user gesture, so sound is allowed)
  const conv = voice.conversations[scenario];
  const timing = T[`${conv.id}-${lang}`];
  const duration = timing?.duration ?? 0;
  const preview = !touched && !reduced;

  const setAudioEl = useCallback((el: HTMLAudioElement | null) => { audio.current = el; }, []);

  // Reset when the sample changes; if the visitor chose it (or was already listening), play it.
  const playRef = useRef<() => void>(() => undefined);
  useEffect(() => {
    audio.current?.pause(); setPlaying(false); setEnded(false); setTime(0); if (audio.current) audio.current.currentTime = 0;
    if (resume.current) { resume.current = false; const id = window.setTimeout(() => playRef.current(), 60); return () => window.clearTimeout(id); }
  }, [scenario, lang]);

  // Clock: real audio time while playing, otherwise the silent preview loop.
  useEffect(() => {
    if (!active) return;
    let raf = 0; let last = performance.now(); const buf = new Uint8Array(64);
    const tick = (now: number) => {
      const dt = (now - last) / 1000; last = now;
      if (playing && audio.current) {
        setTime(audio.current.currentTime);
        if (analyser.current) { analyser.current.getByteTimeDomainData(buf); let s = 0; for (const v of buf) s += (v - 128) ** 2; setLevel(Math.min(1, Math.sqrt(s / buf.length) / 42)); }
      } else if (preview && duration) {
        setTime((t) => (t + dt > duration + 2.2 ? 0 : t + dt)); // hold the finished state for ~2 s, then loop
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active, playing, preview, duration]);

  const play = useCallback(async () => {
    const a = audio.current; if (!a) return;
    if (!touched) { setTouched(true); a.currentTime = 0; setTime(0); }
    setEnded(false);
    if (a.ended || a.currentTime >= duration - 0.05) a.currentTime = 0;
    try {
      if (!analyser.current) {
        const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        const ctx = new AC(); const src = ctx.createMediaElementSource(a); const an = ctx.createAnalyser(); an.fftSize = 128;
        src.connect(an); an.connect(ctx.destination); analyser.current = an;
      }
      await a.play();
    } catch { /* playback blocked or unsupported: the transcript stays readable */ }
  }, [duration, touched]);
  playRef.current = play;
  const pause = useCallback(() => { audio.current?.pause(); }, []);
  const toggle = useCallback(() => (playing ? pause() : play()), [playing, pause, play]);
  const seek = useCallback((v: number) => { setTouched(true); setTime(v); setEnded(false); if (audio.current) audio.current.currentTime = v; }, []);
  const pick = useCallback((i: number) => { setTouched(true); resume.current = true; setScenario((s) => { if (s === i) { resume.current = false; playRef.current(); } return i; }); }, []);
  const pickLang = useCallback((l: Lang) => { setTouched(true); resume.current = playing; setLang((c) => { if (c === l) resume.current = false; return l; }); }, [playing]);

  const shownTime = Math.min(time, duration);
  const finished = ended || (preview && time >= duration);
  const activeLine = timing && !finished ? timing.segments.findIndex((s) => shownTime >= s.start - 0.05 && shownTime <= s.end + 0.3) : -1;
  const reached = timing ? timing.segments.filter((s) => shownTime >= s.start - 0.05).length : 0; // lines started so far
  const linesShown = finished || reduced ? conv.lines.length : reached;
  const speaker = activeLine >= 0 ? conv.lines[activeLine].speaker : null;
  const speaking = (playing || preview) && activeLine >= 0;
  // In preview there is no sound, so derive a believable level from the recorded peaks instead.
  const peaks = timing?.peaks ?? [];
  const peakNow = peaks.length && duration ? peaks[Math.min(peaks.length - 1, Math.floor((shownTime / duration) * peaks.length))] : 0;
  const liveLevel = playing ? level : speaking ? peakNow : 0;

  const audioProps = {
    ref: setAudioEl, src: timing?.src, preload: 'none' as const,
    onPlay: () => setPlaying(true), onPause: () => setPlaying(false),
    onEnded: () => { setPlaying(false); setEnded(true); setTime(duration); },
  };
  return { scenario, pick, lang, pickLang, conv, duration, time: shownTime, progress: duration ? shownTime / duration : 0, playing, preview, finished, toggle, seek, activeLine, linesShown, speaker, speaking, level: liveLevel, peaks, audioProps,
    lineText: (i: number) => conv.lines[i][lang === 'en' ? 'en' : lang === 'hi' ? 'hi' : 'hinglish'] };
}
