import { describe, expect, it } from "vitest";
import { canMix, landingPartners, nextPair, tryInstead } from "./partners";

describe("canMix", () => {
  it("allows two different starting names", () => {
    expect(canMix("Ember", "Harbor")).toBe(true);
    expect(canMix("Harbor", "Ember")).toBe(true);
  });
  it("refuses a name with itself and names without saved results", () => {
    expect(canMix("Ember", "Ember")).toBe(false);
    expect(canMix("Ember", "Kindle")).toBe(false);
    expect(canMix("Kindle", "Cove")).toBe(false);
  });
});

describe("landingPartners", () => {
  it("lists every name that mixes with a starting name", () => {
    expect(landingPartners("Ember").sort()).toEqual(["Harbor", "Juniper", "Pixel"]);
  });
  it("is empty for a name that mixes with nothing", () => {
    expect(landingPartners("Kindle")).toEqual([]);
  });
  it("puts partners not yet tried first", () => {
    expect(landingPartners("Ember", ["Ember+Harbor", "Ember+Juniper"])[0]).toBe("Pixel");
  });
});

describe("tryInstead", () => {
  it("names partners for the starting name in the pair", () => {
    const tip = tryInstead("Ember", "Kindle", []);
    expect(tip).toContain("Ember");
    expect(tip).toMatch(/Harbor|Juniper|Pixel/);
    expect(tip).toContain("Kindle");
  });
  it("points to an untried pair of starting names when neither name mixes", () => {
    const tip = tryInstead("Kindle", "Cove", ["Ember+Juniper"]);
    expect(tip).not.toContain("Ember and Juniper");
    expect(tip).toContain("Sign up");
  });
  it("never sounds like a dead end", () => {
    for (const tip of [tryInstead("Ember", "Kindle", []), tryInstead("Kindle", "Cove", [])]) {
      expect(tip).not.toMatch(/in advance|pre-bred|not bred/i);
    }
  });
});

describe("nextPair", () => {
  it("starts from the names just used", () => {
    expect(nextPair("Ember", "Harbor", ["Ember+Harbor"])).toMatch(/^Try Ember with (Juniper|Pixel)\.$/);
  });
  it("falls back to any pair not mixed yet", () => {
    const tried = ["Ember+Harbor", "Ember+Juniper", "Ember+Pixel", "Harbor+Juniper", "Harbor+Pixel"];
    expect(nextPair("Ember", "Harbor", tried)).toBe("Try Juniper with Pixel.");
  });
  it("nudges to sign up once every pair is mixed", () => {
    const tried = ["Ember+Harbor", "Ember+Juniper", "Ember+Pixel", "Harbor+Juniper", "Harbor+Pixel", "Juniper+Pixel"];
    expect(nextPair("Ember", "Harbor", tried)).toBe("Sign up to breed any two names live.");
  });
});
