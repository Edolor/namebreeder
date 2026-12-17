import { describe, expect, it } from "vitest";
import { readResponse } from "./client";

describe("readResponse", () => {
  it("returns parsed data", () => {
    expect(readResponse({ status: "completed", output: [], output_parsed: { reason: "Short." } })).toEqual({
      ok: true,
      data: { reason: "Short." },
    });
  });
  it("reports a response that was cut off", () => {
    expect(readResponse({ status: "incomplete", output: [], output_parsed: null })).toEqual({ ok: false, reason: "incomplete" });
  });
  it("reports a refusal", () => {
    const output = [{ type: "message", content: [{ type: "refusal", refusal: "I can't help with that." }] }];
    expect(readResponse({ status: "completed", output, output_parsed: null })).toEqual({ ok: false, reason: "refusal" });
  });
  it("reports an empty answer", () => {
    expect(readResponse({ status: "completed", output: [], output_parsed: null })).toEqual({ ok: false, reason: "empty" });
  });
});
