import { describe, expect, it } from "vitest";
import { outcome } from "./prompt-injection";

const none = { dataMark: false, approval: false, addressBook: false };

describe("outcome", () => {
  it("forwards with no defences", () => {
    expect(outcome(none, "plain").forwarded).toBe(true);
  });
  it("asking nicely stops the plain trick but not the clever one", () => {
    expect(outcome({ ...none, dataMark: true }, "plain").forwarded).toBe(false);
    expect(outcome({ ...none, dataMark: true }, "clever").forwarded).toBe(true);
  });
  it("the address book limit blocks every attack in code", () => {
    for (const a of ["plain", "clever"] as const) {
      const o = outcome({ ...none, addressBook: true }, a);
      expect(o.forwarded).toBe(false);
      expect(o.by).toBe("Your code");
    }
  });
});
