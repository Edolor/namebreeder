import { describe, expect, it, vi } from "vitest";
import type { Candidate, Slot } from "@/lib/types";
import type { AiResult } from "./client";
import { breed, seedNames, type BreedInput } from "./breed";

const parent = (name: string): Candidate => ({ name, story: "", slot: "seed", traits: ["feel:warm", "form:real"] });
const child = (name: string, slot: Slot = "meaning"): Candidate => ({ name, story: "A story.", slot, traits: ["feel:calm", "form:real"] });

const input: BreedInput = {
  brief: "a harbour cafe", parentA: parent("Ember"), parentB: parent("Harbor"), taste: [], rules: [],
  kept: [], killed: ["Cinder"], rejected: [], existing: ["Ember", "Harbor", "Cinder"],
};

const answer = (names: Candidate[]): AiResult<{ offspring: Candidate[] }> => ({ ok: true, data: { offspring: names } });

describe("breed", () => {
  it("makes one call when four good names come back", async () => {
    const generateFn = vi.fn().mockResolvedValue(answer([child("Ashore"), child("Glint"), child("Lantern"), child("Kindle")]));
    const result = await breed(input, generateFn);
    expect(generateFn).toHaveBeenCalledTimes(1);
    expect(result).toEqual({ ok: true, names: [child("Ashore"), child("Glint"), child("Lantern"), child("Kindle")], rejected: [], rounds: 1 });
  });

  it("asks again with the rejected names when too few survive", async () => {
    const generateFn = vi
      .fn()
      .mockResolvedValueOnce(answer([child("Ashore"), child("Harbour"), child("Ember"), child("Cinder")]))
      .mockResolvedValueOnce(answer([child("Glint"), child("Lantern"), child("Kindle")]));
    const result = await breed(input, generateFn);
    expect(generateFn).toHaveBeenCalledTimes(2);
    const secondInput: string = generateFn.mock.calls[1][0].input;
    expect(secondInput).toContain("Harbour");
    expect(secondInput).toContain("Cinder");
    expect(result.ok && result.names.map((n) => n.name)).toEqual(["Ashore", "Glint", "Lantern", "Kindle"]);
    expect(result.ok && result.rejected.map((r) => r.name)).toEqual(["Harbour", "Ember", "Cinder"]);
  });

  it("gives up after two rounds with nothing usable", async () => {
    const generateFn = vi.fn().mockResolvedValue(answer([child("Ember"), child("Harbour")]));
    const result = await breed(input, generateFn);
    expect(generateFn).toHaveBeenCalledTimes(2);
    expect(result).toEqual({ ok: false, message: "Those two would not mix. Try another pair." });
  });

  it("turns an AI failure into a friendly message", async () => {
    const generateFn = vi.fn().mockResolvedValue({ ok: false, reason: "error" });
    await expect(breed(input, generateFn)).resolves.toEqual({ ok: false, message: "The names did not arrive. Try again." });
  });
});

describe("seedNames", () => {
  it("returns checked names marked as seeds", async () => {
    const generateFn = vi.fn().mockResolvedValue(answer([child("Ashore", "meaning"), child("ashore"), child("Glint")]));
    const result = await seedNames("a cafe", generateFn);
    expect(result.ok && result.names.map((n) => [n.name, n.slot])).toEqual([["Ashore", "seed"], ["Glint", "seed"]]);
  });
  it("reports a failed call without throwing", async () => {
    const generateFn = vi.fn().mockResolvedValue({ ok: false, reason: "error" });
    expect((await seedNames("a cafe", generateFn)).ok).toBe(false);
  });
});
