'use client';
import * as React from 'react';
import { api } from '@/hooks/use-session';
import { logProctoringEvent } from '@/services/mock/actions';
import type { Severity } from '@/types';

export const EVENT_LABEL: Record<string, string> = {
  TAB_SWITCH: 'Tab or window switch', FOCUS_LOSS: 'Window lost focus', FULLSCREEN_EXIT: 'Left full screen', COPY_ATTEMPT: 'Copy attempt', PASTE_ATTEMPT: 'Paste attempt',
  CONTEXT_MENU: 'Right-click attempt', PAGE_REFRESH: 'Page refreshed', DUPLICATE_SESSION: 'Second tab opened', NETWORK_OFFLINE: 'Connection lost', NETWORK_RESTORED: 'Connection restored',
  INACTIVITY: 'No activity detected', WEBCAM_DISCONNECTED: 'Webcam disconnected', MIC_DISCONNECTED: 'Microphone disconnected',
};

const logged = new Set<string>();   // survives React strict-mode double effects

interface Opts {
  attemptId: string; studentId: string; attemptToken: string; inactivitySeconds: number; severity: Record<string, Severity>;
  onEvent: (type: string, severity: Severity, countNonInfo: number) => void;
}

/**
 * Real browser-level monitoring. It detects and records events; it cannot prevent a candidate
 * from using another device, taking OS screenshots or recording the screen.
 */
export function useProctoring(o: Opts) {
  const [online, setOnline] = React.useState(true);
  const [duplicate, setDuplicate] = React.useState(false);
  const buffer = React.useRef<{ type: string; at: number; detail?: string }[]>([]);
  const ref = React.useRef(o); ref.current = o;

  const record = React.useCallback((type: string, detail?: string, onceKey?: string) => {
    const c = ref.current;
    if (onceKey) { const k = `${c.attemptId}:${onceKey}`; if (logged.has(k)) return; logged.add(k); }
    const at = Date.now();
    const count = logProctoringEvent({ attemptId: c.attemptId, studentId: c.studentId, at: new Date(at).toISOString(), type, detail, source: 'BROWSER' });
    buffer.current.push({ type, at, detail });
    c.onEvent(type, c.severity[type] ?? 'LOW', count);
  }, []);

  React.useEffect(() => {
    setOnline(navigator.onLine);
    const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
    if (nav?.type === 'reload') record('PAGE_REFRESH', 'The examination page was reloaded.', `refresh:${Math.round(performance.timeOrigin)}`);

    let lastHidden = 0;
    const onVisibility = () => { if (document.hidden) { lastHidden = Date.now(); record('TAB_SWITCH', 'The examination tab was hidden.'); } };
    const onBlur = () => { setTimeout(() => { if (!document.hidden && Date.now() - lastHidden > 1000 && !document.hasFocus()) record('FOCUS_LOSS', 'The browser window lost focus.'); }, 300); };
    const onFullscreen = () => { if (!document.fullscreenElement) record('FULLSCREEN_EXIT', 'Full screen was exited.'); };
    const onCopy = (e: Event) => { e.preventDefault(); record('COPY_ATTEMPT', e.type === 'cut' ? 'Cut blocked.' : 'Copy blocked.'); };
    const onPaste = (e: Event) => { e.preventDefault(); record('PASTE_ATTEMPT', 'Paste blocked.'); };
    const onContext = (e: Event) => { e.preventDefault(); record('CONTEXT_MENU', 'Context menu blocked.'); };
    const onKey = (e: KeyboardEvent) => { if ((e.ctrlKey || e.metaKey) && ['p', 's', 'u'].includes(e.key.toLowerCase())) e.preventDefault(); };
    const onOffline = () => { setOnline(false); record('NETWORK_OFFLINE', 'Browser reported no connection.'); };
    const onOnline = () => { setOnline(true); record('NETWORK_RESTORED', 'Connection restored.'); };

    let lastInput = Date.now(); let idleLogged = false;
    const onInput = () => { lastInput = Date.now(); idleLogged = false; };
    const idle = setInterval(() => { if (!idleLogged && Date.now() - lastInput > ref.current.inactivitySeconds * 1000) { idleLogged = true; record('INACTIVITY', `No input for ${ref.current.inactivitySeconds} seconds.`); } }, 5000);

    // Duplicate tab detection: the first tab stays active, later tabs are blocked.
    const tabId = Math.random().toString(36).slice(2);
    let bc: BroadcastChannel | null = null; let helloAt = Date.now();
    if ('BroadcastChannel' in window) {
      bc = new BroadcastChannel(`fsk_exam_${o.attemptId}`);
      bc.onmessage = (m) => {
        if (m.data?.id === tabId) return;
        if (m.data?.t === 'hello') { bc!.postMessage({ t: 'active', id: tabId }); record('DUPLICATE_SESSION', 'The assessment was opened in a second tab.', `dup:${m.data.id}`); }
        if (m.data?.t === 'active' && Date.now() - helloAt < 1500) setDuplicate(true);
      };
      helloAt = Date.now(); bc.postMessage({ t: 'hello', id: tabId });
    }

    const flush = setInterval(() => {
      if (!buffer.current.length || !navigator.onLine) return;
      const events = buffer.current.splice(0, 50);
      api('/api/proctoring/events', { attemptToken: ref.current.attemptToken, events }).then((r) => { if (!r.ok && r.status === 0) buffer.current.unshift(...events); });
    }, 5000);

    document.addEventListener('visibilitychange', onVisibility); window.addEventListener('blur', onBlur); document.addEventListener('fullscreenchange', onFullscreen);
    document.addEventListener('copy', onCopy); document.addEventListener('cut', onCopy); document.addEventListener('paste', onPaste); document.addEventListener('contextmenu', onContext);
    document.addEventListener('keydown', onKey); window.addEventListener('offline', onOffline); window.addEventListener('online', onOnline);
    ['mousemove', 'keydown', 'click', 'scroll', 'touchstart'].forEach((ev) => window.addEventListener(ev, onInput, { passive: true }));
    return () => {
      clearInterval(idle); clearInterval(flush); bc?.close();
      document.removeEventListener('visibilitychange', onVisibility); window.removeEventListener('blur', onBlur); document.removeEventListener('fullscreenchange', onFullscreen);
      document.removeEventListener('copy', onCopy); document.removeEventListener('cut', onCopy); document.removeEventListener('paste', onPaste); document.removeEventListener('contextmenu', onContext);
      document.removeEventListener('keydown', onKey); window.removeEventListener('offline', onOffline); window.removeEventListener('online', onOnline);
      ['mousemove', 'keydown', 'click', 'scroll', 'touchstart'].forEach((ev) => window.removeEventListener(ev, onInput));
    };
  }, [o.attemptId, record]);

  return { online, duplicate, record };
}
