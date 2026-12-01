import { describe, expect, it } from "vitest";
import { isOwner, pct, retentionCell, rupees, stickiness } from "./metrics";

describe("owner metrics (MX-1)", () => {
  it("lets only the listed emails in, ignoring case and spaces", () => {
    const env = { OWNER_EMAILS: " Owner@Example.com, second@example.com " };
    expect(isOwner("owner@example.com", env)).toBe(true);
    expect(isOwner("SECOND@example.com", env)).toBe(true);
    expect(isOwner("someone@example.com", env)).toBe(false);
    expect(isOwner(null, env)).toBe(false);
    expect(isOwner("owner@example.com", {})).toBe(false);
  });
  it("shows shares, rupees and young cohorts plainly", () => {
    expect(pct(1, 4)).toBe("25%");
    expect(pct(0, 0)).toBe("–");
    expect(rupees(24_900)).toBe("₹249");
    expect(rupees(12_345_600)).toBe("₹1,23,456");
    expect(retentionCell(3, 10, false)).toBe("not yet");
    expect(retentionCell(3, 10, true)).toBe("30%");
    expect(stickiness({ dau: 5, mau: 50 })).toBe("10%");
  });
});
