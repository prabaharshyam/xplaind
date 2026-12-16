import { describe, expect, it } from "vitest";
import { sprintEmail, sprintRecipient } from "./email";

const base = { sprintStart: "2027-01-04", projectTitle: "RAG <bot>", shipped: false, siteUrl: "https://x.test", unsubscribeUrl: "https://x.test/stop?t=1" };

describe("sprintEmail (SP-8)", () => {
  it("sends the week a learner is in, whatever day they started (SP-1)", () => {
    const wed = { ...base, sprintStart: "2026-12-16" };
    expect(sprintEmail({ ...wed, today: "2026-12-21" })?.subject).toMatch(/^Week 1: /);
    expect(sprintEmail({ ...wed, today: "2026-12-28" })?.subject).toMatch(/^Week 2: /);
  });

  it("sends each build week with a check-in link to /sprint/me", () => {
    for (const [today, week] of [["2027-01-04", 1], ["2027-01-11", 2], ["2027-01-18", 3], ["2027-01-25", 4]] as const) {
      const e = sprintEmail({ ...base, today });
      expect(e?.subject).toMatch(new RegExp(`^Week ${week}: .*tell us what you shipped$`));
      expect(e?.text).toContain("https://x.test/sprint/me");
    }
  });

  it("sends ship-and-defend once, on the first defend Monday", () => {
    const e = sprintEmail({ ...base, today: "2027-02-01" });
    expect(e?.subject).toBe("Ship it and defend it");
    expect(e?.text).toContain("Ship RAG <bot>");
    expect(sprintEmail({ ...base, today: "2027-02-01", shipped: true })?.text).toContain("Now defend it");
    expect(sprintEmail({ ...base, today: "2027-02-08" })).toBeNull();
    expect(sprintEmail({ ...base, today: "2027-02-15" })).toBeNull();
  });

  it("escapes the html and carries the unsubscribe link", () => {
    const e = sprintEmail({ ...base, today: "2027-01-04" })!;
    expect(e.html).toContain("RAG &lt;bot&gt;");
    expect(e.html).not.toContain("<bot>");
    expect(e.text).toContain("Stop these emails: https://x.test/stop?t=1");
    expect(e.html).toContain("https://x.test/stop?t=1");
  });
});

describe("sprintRecipient (SP-8 consent)", () => {
  const e = { email: "a@x.in", email_consent_at: "2026-12-15T10:00:00Z", unsubscribed_at: null, unsubscribe_token: "tok-s" };
  it("sends to a learner who ticked the sprint email box", () =>
    expect(sprintRecipient(e, "https://x.test")).toEqual({ email: "a@x.in", unsubscribeUrl: "https://x.test/api/sprint/unsubscribe?token=tok-s" }));
  it("sends nothing without the opt-in", () => {
    expect(sprintRecipient(null, "https://x.test")).toBeNull();
    expect(sprintRecipient({ ...e, email_consent_at: null }, "https://x.test")).toBeNull();
    expect(sprintRecipient({ ...e, email: null }, "https://x.test")).toBeNull();
  });
  it("sends nothing after the learner stops the emails", () => expect(sprintRecipient({ ...e, unsubscribed_at: "2027-01-11" }, "https://x.test")).toBeNull());
});
