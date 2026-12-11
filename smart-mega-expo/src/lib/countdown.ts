/** Pure countdown maths, shared by the component and its tests. */
type Phase = "before" | "live" | "ended";
export function countdownState(now: number, startsAt: string, endsAt: string) {
  const start = Date.parse(startsAt), end = Date.parse(endsAt);
  const phase: Phase = now < start ? "before" : now <= end ? "live" : "ended";
  const diff = Math.max(0, start - now);
  return { phase, days: Math.floor(diff / 86_400_000), hours: Math.floor(diff / 3_600_000) % 24, minutes: Math.floor(diff / 60_000) % 60, seconds: Math.floor(diff / 1000) % 60 };
}

