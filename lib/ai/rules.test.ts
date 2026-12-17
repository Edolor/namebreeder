import { describe, expect, it } from "vitest";
import type { Rule } from "@/lib/types";
import { cleanRules } from "./rules";

const existing = (label: string, kind: Rule["kind"] = "avoid", value = label): Rule => ({ id: label, project_id: "p", kind, value, label });

describe("cleanRules", () => {
  it("keeps a whole-number syllable limit", () => {
    expect(cleanRules([{ kind: "max_syllables", value: "2", label: "Two syllables at most" }], [])).toHaveLength(1);
  });
  it("drops a syllable limit that is not a number", () => {
    expect(cleanRules([{ kind: "max_syllables", value: "lots", label: "Short names" }], [])).toEqual([]);
  });
  it("drops a syllable limit out of range", () => {
    expect(cleanRules([{ kind: "max_syllables", value: "9", label: "Nine syllables at most" }], [])).toEqual([]);
  });
  it("drops a label the project already has", () => {
    expect(cleanRules([{ kind: "avoid", value: "tech", label: "No tech-sounding names" }], [existing("No tech-sounding names")])).toEqual([]);
  });
  it("drops empty labels", () => {
    expect(cleanRules([{ kind: "prefer", value: "nature", label: "  " }], [])).toEqual([]);
  });
  it("returns nothing for nothing", () => {
    expect(cleanRules([], [])).toEqual([]);
  });
  it("stops at ten rules in a project", () => {
    const ten = Array.from({ length: 10 }, (_, i) => existing(`Rule ${i}`));
    expect(cleanRules([{ kind: "avoid", value: "x", label: "One more" }], ten)).toEqual([]);
  });
});
