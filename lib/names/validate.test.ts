import { describe, expect, it } from "vitest";
import type { Candidate } from "@/lib/types";
import { validateOffspring } from "./validate";

const candidate = (name: string): Candidate => ({ name, story: "A story.", slot: "meaning", traits: ["feel:calm", "form:real"] });
const accepted = (result: ReturnType<typeof validateOffspring>) => result.accepted.map((c) => c.name);
const rejected = (result: ReturnType<typeof validateOffspring>) => result.rejected.map((r) => r.name);

describe("validateOffspring", () => {
  it("rejects a near copy of an existing name", () => {
    const result = validateOffspring([candidate("Harbour")], { existing: ["Harbor"], rules: [] });
    expect(rejected(result)).toEqual(["Harbour"]);
  });

  it("rejects a killed name that comes back", () => {
    const result = validateOffspring([candidate("Ember")], { existing: ["Juniper", "Ember"], rules: [] });
    expect(accepted(result)).toEqual([]);
  });

  it("keeps the first of two siblings that match", () => {
    const result = validateOffspring([candidate("Glint"), candidate("glint")], { existing: [], rules: [] });
    expect(accepted(result)).toEqual(["Glint"]);
    expect(rejected(result)).toEqual(["glint"]);
  });

  it("follows a syllable limit", () => {
    const result = validateOffspring([candidate("Juniper"), candidate("Ashore")], {
      existing: [], rules: [{ kind: "max_syllables", value: "2" }],
    });
    expect(accepted(result)).toEqual(["Ashore"]);
    expect(rejected(result)).toEqual(["Juniper"]);
  });

  it("follows a one-word rule", () => {
    const result = validateOffspring([candidate("Dutch Courage")], { existing: [], rules: [{ kind: "one_word", value: "" }] });
    expect(rejected(result)).toEqual(["Dutch Courage"]);
  });

  it("accepts accented letters and rejects digits and empty names", () => {
    const result = validateOffspring([candidate("Café Noir"), candidate("Name123"), candidate("")], { existing: [], rules: [] });
    expect(accepted(result)).toEqual(["Café Noir"]);
    expect(rejected(result)).toEqual(["Name123", ""]);
  });

  it("gives a reason for every rejection", () => {
    const result = validateOffspring([candidate("Name123")], { existing: [], rules: [] });
    expect(result.rejected[0].reason.length).toBeGreaterThan(0);
  });

  it("rejects a slot label returned in place of a name", () => {
    const result = validateOffspring([candidate("meaning"), candidate("Wildcard"), candidate("Ashore")], { existing: [], rules: [] });
    expect(accepted(result)).toEqual(["Ashore"]);
  });
});
