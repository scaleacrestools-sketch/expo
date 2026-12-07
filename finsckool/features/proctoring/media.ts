'use client';
// Holds the candidate's camera/microphone stream across client-side navigation between the
// device check and the examination. Nothing is uploaded or recorded in this preview: the
// stream is used for the live self-view and for detecting that the devices stay connected.
let stream: MediaStream | null = null;

export const getStream = () => (stream && stream.active ? stream : null);
export function setStream(s: MediaStream | null) { if (stream && stream !== s) stopStream(); stream = s; }
export function stopStream() { stream?.getTracks().forEach((t) => t.stop()); stream = null; }

export async function requestMedia(kind: { video?: boolean; audio?: boolean }): Promise<{ ok: true; stream: MediaStream } | { ok: false; reason: 'UNSUPPORTED' | 'DENIED' | 'NO_DEVICE' | 'ERROR'; message: string }> {
  if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) return { ok: false, reason: 'UNSUPPORTED', message: 'This browser does not support camera or microphone access.' };
  try {
    const s = await navigator.mediaDevices.getUserMedia({ video: kind.video ? { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: 'user' } : false, audio: !!kind.audio });
    return { ok: true, stream: s };
  } catch (e: any) {
    const n = e?.name ?? '';
    if (n === 'NotAllowedError' || n === 'SecurityError') return { ok: false, reason: 'DENIED', message: 'Permission was denied. Allow access from the address bar and try again.' };
    if (n === 'NotFoundError' || n === 'OverconstrainedError') return { ok: false, reason: 'NO_DEVICE', message: 'No device was found. Connect a webcam or microphone and try again.' };
    return { ok: false, reason: 'ERROR', message: 'The device could not be started. Close other apps using it and try again.' };
  }
}

/** Adds the tracks of `extra` to the shared stream (used when mic is granted after camera). */
export function mergeIntoStream(extra: MediaStream) {
  if (!stream) { stream = extra; return stream; }
  extra.getTracks().forEach((t) => stream!.addTrack(t));
  return stream;
}

export async function enterFullscreen(): Promise<boolean> {
  try { if (document.fullscreenElement) return true; await document.documentElement.requestFullscreen(); return !!document.fullscreenElement; } catch { return false; }
}
export async function exitFullscreen() { try { if (document.fullscreenElement) await document.exitFullscreen(); } catch { /* ignore */ } }
