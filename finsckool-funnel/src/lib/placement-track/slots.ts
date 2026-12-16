/** Mentor-call slots — same generation rule and times as the live portal (no scheduling backend exists). */
export const TIME_SLOTS = [
  "11:00 AM",
  "11:30 AM",
  "12:00 PM",
  "12:30 PM",
  "1:00 PM",
  "2:30 PM",
  "3:00 PM",
  "3:30 PM",
  "4:00 PM",
  "4:30 PM",
  "5:00 PM",
  "6:00 PM",
  "6:30 PM",
  "7:00 PM",
  "7:30 PM",
] as const;

export const SLOT_GROUPS = [
  { label: "Morning", times: TIME_SLOTS.slice(0, 4) },
  { label: "Afternoon", times: TIME_SLOTS.slice(4, 11) },
  { label: "Evening", times: TIME_SLOTS.slice(11) },
];

export interface SlotDay {
  key: string; // e.g. "Monday, 21 Dec 2026" — the value sent to the webhook, unchanged
  label: string; // "21 Dec"
  dow: string; // "Mon"
}

/** Next six days starting tomorrow, skipping Sundays (live rule). */
export function nextSlotDays(from = new Date()): SlotDay[] {
  const days: SlotDay[] = [];
  const d = new Date(from);
  while (days.length < 6) {
    d.setDate(d.getDate() + 1);
    if (d.getDay() === 0) continue;
    days.push({
      key: d.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "short", year: "numeric" }),
      label: d.toLocaleDateString("en-IN", { day: "numeric", month: "short" }),
      dow: d.toLocaleDateString("en-IN", { weekday: "short" }),
    });
  }
  return days;
}

export const formatDateTime = (ms: number) =>
  new Date(ms).toLocaleString("en-IN", { day: "numeric", month: "long", year: "numeric", hour: "numeric", minute: "2-digit" });
