import { describe, expect, it } from "vitest";
import { validateOffspring } from "@/lib/names/validate";
import { LANDING_PARENTS, pairKey } from "./parents";
import { LANDING_PAIRS as pairs, resolveStarterKeys } from "./pairs";

describe("landing pairs", () => {
  it("has saved results for every pair of the four parents", () => {
    const names = LANDING_PARENTS.map((parent) => parent.name);
    const expected = names.flatMap((a, i) => names.slice(i + 1).map((b) => pairKey(a, b))).sort();
    expect(Object.keys(pairs).sort()).toEqual(expected);
  });
  it("only holds names that pass the same checks as live breeding", () => {
    for (const offspring of Object.values(pairs)) {
      const checked = validateOffspring(offspring, { existing: LANDING_PARENTS.map((p) => p.name), rules: [] });
      expect(checked.rejected).toEqual([]);
    }
  });
});

describe("resolveStarterKeys", () => {
  it("returns saved names the browser asked to carry over", () => {
    expect(resolveStarterKeys([{ pair: "Ember+Harbor", name: "Ashore" }]).map((c) => c.name)).toEqual(["Ashore"]);
  });
  it("ignores names that were never bred in advance", () => {
    expect(resolveStarterKeys([{ pair: "Ember+Harbor", name: "Megacorp" }, { pair: "Nope+Never", name: "Ashore" }])).toEqual([]);
  });
  it("takes each name once", () => {
    const key = { pair: "Ember+Harbor", name: "Ashore" };
    expect(resolveStarterKeys([key, key])).toHaveLength(1);
  });
});
