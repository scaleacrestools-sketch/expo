import { describe, expect, it } from "vitest";
import { exhibitorLeadSchema, parentRegistrationSchema } from "@/lib/validation";

const parent = { eventId: "evt_agra_2027", name: "Test Parent", mobile: "+91 98765 43210", locality: "Agra", classSought: "Class 1–5", schoolType: "Day school", preferredDay: "Either day", consentEvent: true };

describe("parent registration", () => {
  it("accepts a valid form and normalises the mobile number", () => {
    const r = parentRegistrationSchema.safeParse(parent);
    expect(r.success).toBe(true);
    if (r.success) { expect(r.data.mobile).toBe("9876543210"); expect(r.data.consentShare).toBe(false); expect(r.data.consentMarketing).toBe(false); }
  });
  it("full form still requires locality and school type", () => {
    const short = { eventId: parent.eventId, name: parent.name, mobile: parent.mobile, classSought: parent.classSought, preferredDay: parent.preferredDay, consentEvent: true };
    const r = parentRegistrationSchema.safeParse(short);
    expect(r.success).toBe(false);
    if (!r.success) expect(r.error.issues.map((i) => i.path[0]).sort()).toEqual(["locality", "schoolType"]);
  });
  it("short hero form (quick) needs only name, mobile, class and consent", () => {
    const short = { eventId: parent.eventId, name: parent.name, mobile: parent.mobile, classSought: parent.classSought, preferredDay: parent.preferredDay, consentEvent: true };
    expect(parentRegistrationSchema.safeParse({ ...short, quick: true }).success).toBe(true);
    expect(parentRegistrationSchema.safeParse({ ...short, quick: true, consentEvent: false }).success).toBe(false);
  });
  it("rejects invalid mobile numbers", () => {
    for (const mobile of ["12345", "5876543210", "98765432101", "abcdefghij"]) expect(parentRegistrationSchema.safeParse({ ...parent, mobile }).success).toBe(false);
  });
  it("requires event-communication consent", () => {
    expect(parentRegistrationSchema.safeParse({ ...parent, consentEvent: false }).success).toBe(false);
  });
  it("treats an empty email as absent and rejects a malformed one", () => {
    const ok = parentRegistrationSchema.safeParse({ ...parent, email: "" });
    expect(ok.success && ok.data.email).toBe(undefined);
    expect(parentRegistrationSchema.safeParse({ ...parent, email: "nope" }).success).toBe(false);
  });
  it("rejects a filled honeypot", () => {
    expect(parentRegistrationSchema.safeParse({ ...parent, hp: "bot" }).success).toBe(false);
  });
  it("rejects an unknown class option", () => {
    expect(parentRegistrationSchema.safeParse({ ...parent, classSought: "PhD" }).success).toBe(false);
  });
});

describe("exhibitor lead", () => {
  const lead = { name: "Test Contact", institution: "Test School", designation: "Principal", mobile: "9876543210", email: "A@Example.com", institutionType: "Day school", city: "Agra", preferredCity: "Agra", stallPackage: "corner", stallCount: "2", preferredStall: "", consentContact: true };
  it("coerces counts, lowercases email, treats blank stall as none", () => {
    const r = exhibitorLeadSchema.safeParse(lead);
    expect(r.success).toBe(true);
    if (r.success) { expect(r.data.stallCount).toBe(2); expect(r.data.email).toBe("a@example.com"); expect(r.data.preferredStall).toBeUndefined(); }
  });
  it("requires contact consent and a valid package", () => {
    expect(exhibitorLeadSchema.safeParse({ ...lead, consentContact: false }).success).toBe(false);
    expect(exhibitorLeadSchema.safeParse({ ...lead, stallPackage: "gold" }).success).toBe(false);
  });
});
