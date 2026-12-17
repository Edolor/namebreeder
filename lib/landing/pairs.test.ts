import { describe, expect, it } from "vitest";
import { validateOffspring } from "@/lib/names/validate";
import { LANDING_PARENTS, pairKey } from "./parents";
import { LANDING_PAIRS as pairs } from "./pairs";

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
