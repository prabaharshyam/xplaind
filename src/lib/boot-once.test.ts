import { describe, expect, it } from "vitest";
import { BOOT_KEY, BOOT_SCRIPT, hasBooted, markBooted } from "./boot-once";

const memory = () => {
  const data = new Map<string, string>();
  return { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v) };
};
const broken = () => {
  throw new Error("SecurityError: storage is disabled");
};
const throwing = () => ({
  getItem: () => {
    throw new Error("QuotaExceededError");
  },
  setItem: () => {
    throw new Error("QuotaExceededError");
  },
});

describe("splash once per session (AQ-5)", () => {
  it("is not booted until marked, then is", () => {
    const store = memory();
    expect(hasBooted(() => store)).toBe(false);
    markBooted(() => store);
    expect(hasBooted(() => store)).toBe(true);
    expect(store.getItem(BOOT_KEY)).toBe("1");
  });

  it("treats storage that throws as not booted, and never throws itself", () => {
    expect(hasBooted(broken)).toBe(false);
    expect(() => markBooted(broken)).not.toThrow();
    expect(hasBooted(throwing)).toBe(false);
    expect(() => markBooted(throwing)).not.toThrow();
  });

  it("the inline script hides the splash only when the session has booted, and survives broken storage", () => {
    const run = (storage: unknown, search = "") => {
      const splash = { dataset: { state: "boot" } as Record<string, string>, style: {} as Record<string, string> };
      const doc = { getElementById: (id: string) => (id === "xp-splash" ? splash : null) };
      new Function("sessionStorage", "document", "location", BOOT_SCRIPT)(storage, doc, { search });
      return splash.dataset.state;
    };
    const booted = memory();
    booted.setItem(BOOT_KEY, "1");
    expect(run(booted)).toBe("idle");
    expect(run(memory())).toBe("boot");
    expect(run(throwing())).toBe("boot");
    // ADS-4: someone who tapped an ad goes straight to the page.
    for (const ad of ["?utm_source=ig", "?a=1&gclid=x", "?fbclid=x"]) expect(run(memory(), ad)).toBe("idle");
    expect(run(memory(), "?next=/pricing")).toBe("boot");
  });
});
