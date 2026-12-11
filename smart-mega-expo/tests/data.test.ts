import { describe, expect, it } from "vitest";
import { countdownState } from "@/lib/countdown";
import { cities, events, getEventsForCity, stallLayouts, SHOW_PLANNED_CITIES } from "@/data/events";
import { eventLd } from "@/lib/seo";

const agra = events.find((e) => e.id === "evt_agra_2027")!;

describe("Agra 2027 source of truth", () => {
  it("has the brochure dates, stall count and prices", () => {
    expect(agra.startsAt.startsWith("2027-01-30T10:00")).toBe(true);
    expect(agra.endsAt.startsWith("2027-01-31T18:00")).toBe(true);
    expect(agra.totalStalls).toBe(50);
    const basic = agra.stallPackages.find((p) => p.id === "basic")!, corner = agra.stallPackages.find((p) => p.id === "corner")!;
    expect([basic.priceInr, basic.bookingAmountInr, basic.balanceInr]).toEqual([40000, 20000, 20000]);
    expect([corner.priceInr, corner.bookingAmountInr, corner.balanceInr]).toEqual([45000, 20000, 25000]);
  });
  it("lays out 50 unique stalls with the six brochure corner stalls", () => {
    const stalls = stallLayouts[agra.id];
    expect(new Set(stalls.map((s) => s.number)).size).toBe(50);
    expect(stalls.filter((s) => s.category === "corner").map((s) => s.number).sort((a, b) => a - b)).toEqual([16, 20, 21, 26, 30, 31]);
  });
  it("stalls do not overlap", () => {
    const s = stallLayouts[agra.id];
    for (let i = 0; i < s.length; i++) for (let j = i + 1; j < s.length; j++) {
      const a = s[i], b = s[j];
      expect(a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h, `stalls ${a.number} and ${b.number}`).toBe(false);
    }
  });
  it("publishes no invented schools, sponsors or gallery photographs", () => {
    expect(agra.schools).toEqual([]); expect(agra.sponsorshipPackages).toEqual([]); expect(agra.gallery).toEqual([]);
  });
});

describe("multi-city platform", () => {
  it("shows only cities with an announced edition while planned cities are switched off", () => {
    expect(SHOW_PLANNED_CITIES).toBe(false);
    expect(cities.map((c) => c.slug)).toEqual(["agra"]);
    expect(cities.filter((c) => getEventsForCity(c.slug).length).map((c) => c.slug)).toEqual(["agra"]);
  });
  it("emits Event structured data for the announced edition", () => {
    const ld = eventLd(agra) as Record<string, unknown>;
    expect(ld["@type"]).toBeTruthy(); expect(ld.startDate).toBe(agra.startsAt);
  });
});

describe("countdown", () => {
  const { startsAt, endsAt } = agra;
  it("counts down before the event", () => {
    const s = countdownState(Date.parse(startsAt) - (2 * 86_400_000 + 3 * 3_600_000 + 4 * 60_000 + 5000), startsAt, endsAt);
    expect(s).toEqual({ phase: "before", days: 2, hours: 3, minutes: 4, seconds: 5 });
  });
  it("switches to live and ended", () => {
    expect(countdownState(Date.parse(startsAt) + 1, startsAt, endsAt).phase).toBe("live");
    expect(countdownState(Date.parse(endsAt) + 1, startsAt, endsAt).phase).toBe("ended");
  });
});
