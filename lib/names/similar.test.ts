import { describe, expect, it } from "vitest";
import { isTooSimilar } from "./similar";

describe("isTooSimilar", () => {
  it("treats a one-letter spelling change on a long name as the same", () => {
    expect(isTooSimilar("Harbor", "harbour")).toBe(true);
  });
  it("lets short names differ by one letter", () => {
    expect(isTooSimilar("Oat", "Oak")).toBe(false);
  });
  it("keeps names that differ by more than one edit", () => {
    expect(isTooSimilar("Ember", "Timber")).toBe(false);
  });
  it("ignores spaces", () => {
    expect(isTooSimilar("Bit wharf", "Bitwharf")).toBe(true);
  });
});
