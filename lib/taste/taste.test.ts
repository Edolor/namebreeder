import { describe, expect, it } from "vitest";
import type { NameRow, Status, Trait } from "@/lib/types";
import { computeTaste } from "./taste";

const name = (status: Status, traits: Trait[] = ["feel:calm"]): Pick<NameRow, "status" | "traits"> => ({ status, traits });
const verdictFor = (names: Pick<NameRow, "status" | "traits">[]) =>
  computeTaste(names).find((stat) => stat.trait === "feel:calm")?.verdict;

describe("computeTaste", () => {
  it("has nothing to say without names", () => {
    expect(computeTaste([])).toEqual([]);
  });
  it("calls two decisions too early", () => {
    expect(verdictFor([name("starred"), name("starred")])).toBe("early");
  });
  it("sees a liking at three kept and one killed", () => {
    expect(verdictFor([name("starred"), name("crowned"), name("starred"), name("killed")])).toBe("likes");
  });
  it("sees a dislike at one kept and three killed", () => {
    expect(verdictFor([name("starred"), name("killed"), name("killed"), name("killed")])).toBe("dislikes");
  });
  it("calls an even split mixed", () => {
    expect(verdictFor([name("starred"), name("starred"), name("killed"), name("killed")])).toBe("mixed");
  });
  it("ignores names nobody has decided on", () => {
    const decided = [name("starred"), name("starred"), name("killed"), name("killed")];
    expect(computeTaste([...decided, name("new"), name("new")])).toEqual(computeTaste(decided));
  });
  it("puts the most decided traits first and counts each side", () => {
    const stats = computeTaste([name("starred", ["feel:bold"]), name("killed", ["feel:calm"]), name("killed", ["feel:calm"])]);
    expect(stats).toEqual([
      { trait: "feel:calm", kept: 0, killed: 2, verdict: "early" },
      { trait: "feel:bold", kept: 1, killed: 0, verdict: "early" },
    ]);
  });
});
