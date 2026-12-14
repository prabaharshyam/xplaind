import { describe, expect, it } from "vitest";
import { STORES, amazonLink, storeFor } from "./books";

describe("amazonLink (BK-2, GL-1)", () => {
  const url = "https://www.amazon.in/s?k=AI+Engineering+Chip+Huyen&i=stripbooks";

  it("adds a valid Associates tag on the India store", () => {
    const out = new URL(amazonLink(url, STORES.IN, "xplaind-21"));
    expect(out.hostname).toBe("www.amazon.in");
    expect(out.searchParams.get("tag")).toBe("xplaind-21");
    expect(out.searchParams.get("k")).toBe("AI Engineering Chip Huyen");
  });

  it("leaves the link untagged when no tag is set or the tag looks wrong", () => {
    expect(amazonLink(url, STORES.IN, undefined)).toBe(url);
    expect(amazonLink(url, STORES.IN, "")).toBe(url);
    expect(amazonLink(url, STORES.IN, "evil&x=1")).toBe(url);
    expect(new URL(amazonLink(url, STORES.US, "xplaind-21")).searchParams.get("tag")).toBeNull(); // a US tag ends in -20
  });

  it("sends the reader to their own store, with the same search", () => {
    expect(storeFor("IN")).toBe(STORES.IN);
    expect(storeFor("gb")).toBe(STORES.GB);
    expect(storeFor("US")).toBe(STORES.US);
    expect(storeFor("DE")).toBe(STORES.US);
    expect(storeFor(null)).toBe(STORES.US);
    const us = new URL(amazonLink(url, STORES.US, "xplaind-20"));
    expect(us.hostname).toBe("www.amazon.com");
    expect(us.searchParams.get("k")).toBe("AI Engineering Chip Huyen");
    expect(us.searchParams.get("tag")).toBe("xplaind-20");
    expect(new URL(amazonLink(url, STORES.GB)).hostname).toBe("www.amazon.co.uk");
  });

  it("never touches a link to another site", () => {
    const other = "https://example.com/book";
    expect(amazonLink(other, STORES.US, "xplaind-20")).toBe(other);
  });
});
