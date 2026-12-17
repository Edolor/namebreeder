import { describe, expect, it } from "vitest";
import { isGrounded } from "./ground";

const source = 'From Latin Canariae Insulae ("Islands of Dogs"), the Canary Islands.';

describe("isGrounded", () => {
  it("accepts an exact piece of the source", () => {
    expect(isGrounded("Canariae Insulae", source)).toBe(true);
  });
  it("accepts the same piece with curly quotes and odd spacing", () => {
    expect(isGrounded("“Islands  of Dogs”", source)).toBe(true);
  });
  it("rejects an invented phrase", () => {
    expect(isGrounded("named after yellow birds", source)).toBe(false);
  });
  it("rejects a quote too short to prove anything", () => {
    expect(isGrounded("the", source)).toBe(false);
  });
});
