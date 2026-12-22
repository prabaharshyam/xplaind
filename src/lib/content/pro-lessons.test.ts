import { describe, expect, it } from "vitest";
import { isBasicsLevel } from "@/lib/lesson-access";
import { getPaths, getStop, getStops } from "./index";
import { pathView } from "./paths";
import { proCatalog } from "./pro-lessons";

describe("the Pro lessons on the pricing page (PAY-24)", () => {
  const c = proCatalog();

  it("counts every lesson once, as free or Pro", () => {
    expect(c.free + c.pro).toBe(getStops().length);
    expect(c.free).toBe(getStops().filter((s) => isBasicsLevel(s.level)).length);
  });
  it("lists every Pro lesson somewhere, and no basics lesson anywhere", () => {
    const listed = [...c.roles.flatMap((r) => r.groups.flatMap((g) => g.lessons)), ...c.more];
    expect(new Set(listed.map((l) => l.id)).size).toBe(c.pro);
    expect(listed.filter((l) => isBasicsLevel(getStop(l.id)!.level))).toEqual([]);
  });
  it("agrees with the lesson count each role shows", () => {
    for (const p of getPaths()) {
      const r = c.roles.find((x) => x.id === p.id)!;
      expect(r.free + r.pro, p.id).toBe(pathView(p).counts.all);
    }
  });
});
