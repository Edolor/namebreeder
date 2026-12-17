import { describe, expect, it } from "vitest";
import { countSyllables } from "./syllables";

describe("countSyllables", () => {
  it.each([
    ["Glint", 1], ["Harbor", 2], ["Ashore", 2], ["Bramble", 2], ["Nightcap", 2],
    ["Windbreak", 2], ["Juniper", 3], ["Canary", 3], ["Semaphore", 3], ["Dutch Courage", 3],
  ])("%s has %i", (name, expected) => {
    expect(countSyllables(name)).toBe(expected);
  });
});
