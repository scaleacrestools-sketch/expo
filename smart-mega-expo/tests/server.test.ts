import { describe, expect, it } from "vitest";
import { PERMISSIONS, can, DEMO_USERS } from "@/server/auth";
import { toCsv } from "@/server/csv";
import { hashPassword, makeId, qrToken, rateLimit, safeEqual, verifyPassword, verifyQrToken } from "@/server/security";
import { demoSeed } from "@/server/seed";

describe("QR pass tokens", () => {
  it("verifies a genuine token and returns the registration id", () => {
    expect(verifyQrToken(qrToken("AGR27-ABCD2345", "evt_agra_2027"), "evt_agra_2027")).toBe("AGR27-ABCD2345");
  });
  it("rejects forged, tampered and cross-event tokens", () => {
    const t = qrToken("AGR27-ABCD2345", "evt_agra_2027");
    expect(verifyQrToken("AGR27-ABCD2345.forgedsignature0000000", "evt_agra_2027")).toBeNull();
    expect(verifyQrToken(t.replace("ABCD", "WXYZ"), "evt_agra_2027")).toBeNull();
    expect(verifyQrToken(t, "evt_delhi_2027")).toBeNull();
    expect(verifyQrToken("nodot", "evt_agra_2027")).toBeNull();
  });
});

describe("passwords and ids", () => {
  it("hashes with a salt and verifies", () => {
    const h = hashPassword("correct horse");
    expect(h).not.toContain("correct horse");
    expect(verifyPassword("correct horse", h)).toBe(true);
    expect(verifyPassword("wrong", h)).toBe(false);
    expect(verifyPassword("x", "garbage")).toBe(false);
    expect(hashPassword("correct horse")).not.toBe(h);
  });
  it("safeEqual handles length mismatch", () => { expect(safeEqual("a", "ab")).toBe(false); expect(safeEqual("ab", "ab")).toBe(true); });
  it("makes prefixed ids without ambiguous characters", () => { expect(makeId("AGR27")).toMatch(/^AGR27-[2-9A-HJ-NP-Z]{8}$/); });
});

describe("rate limit", () => {
  it("blocks after the limit within a window", () => {
    const k = `t-${Math.random()}`;
    expect([1, 2, 3, 4].map(() => rateLimit(k, 3, 60_000))).toEqual([true, true, true, false]);
  });
});

describe("CSV export", () => {
  it("neutralises spreadsheet formulas and escapes quotes and commas", () => {
    const csv = toCsv([{ name: "=HYPERLINK(\"x\")", note: "a, b", n: 1, consent: { marketing: true }, list: [1, 2] }]);
    const [head, row] = csv.split("\n");
    expect(head).toBe("name,note,n,consent.marketing,list");
    expect(row.startsWith("\"'=HYPERLINK(\"\"x\"\")\"")).toBe(true);
    expect(row).toContain("\"a, b\"");
    expect(row.endsWith("true,1 | 2")).toBe(true);
  });
  it("returns an empty string for no rows", () => { expect(toCsv([])).toBe(""); });
});

describe("role permissions", () => {
  const user = (role: string) => DEMO_USERS.find((u) => u.role === role)!;
  it("super admin sees every module", () => { for (const m of Object.keys(PERMISSIONS)) expect(can(user("super_admin"), m as keyof typeof PERMISSIONS)).toBe(true); });
  it("restricts finance data", () => {
    expect(can(user("registration_staff"), "payments")).toBe(false);
    expect(can(user("content_manager"), "registrations")).toBe(false);
    expect(can(user("finance_manager"), "payments", "export")).toBe(true);
    expect(can(user("registration_staff"), "registrations", "export")).toBe(false);
    expect(can(null, "dashboard")).toBe(false);
  });
});

describe("demonstration seed", () => {
  it("flags every record as demo", () => {
    for (const rows of Object.values(demoSeed)) for (const r of rows) expect(r.isDemo).toBe(true);
  });
});
