import { describe, expect, it } from "vitest";
import type { Candidate, Rule } from "@/lib/types";
import { buildBreedInput } from "./prompts";

const parent = (name: string): Candidate => ({ name, story: "", slot: "seed", traits: ["feel:warm", "form:real"] });
const rule = (label: string): Rule => ({ id: label, project_id: "p", kind: "avoid", value: label, label });

describe("buildBreedInput", () => {
  it("includes everything the model needs to avoid repeats and follow rules", () => {
    const text = buildBreedInput({
      brief: "a bakery for people who can't eat gluten",
      parentA: parent("Ember"),
      parentB: parent("Harbor"),
      taste: [{ trait: "feel:calm", kept: 3, killed: 0, verdict: "likes" }],
      rules: [rule("No tech-sounding names"), rule("Nothing about wheat")],
      kept: ["Ashore"],
      killed: ["Crumbly", "Loafer"],
      rejected: [{ name: "Harbour", reason: "too close to Harbor" }],
    });
    for (const expected of [
      "a bakery for people who can't eat gluten", "Ember", "Harbor", "No tech-sounding names", "Nothing about wheat",
      "Crumbly", "Loafer", "Harbour", "too close to Harbor",
    ]) {
      expect(text).toContain(expected);
    }
  });
});
