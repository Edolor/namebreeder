import { describe, expect, it } from "vitest";
import { NODE_HEIGHT, NODE_WIDTH } from "./layout";
import { FRAME_LABEL, FRAME_PAD, frameAround } from "./groups";

describe("frameAround", () => {
  it("wraps every card with padding and room for its label on top", () => {
    const frame = frameAround("Starting names", [{ x: 0, y: 0 }, { x: 300, y: 200 }]);
    expect(frame).toEqual({
      label: "Starting names",
      x: -FRAME_PAD,
      y: -FRAME_PAD - FRAME_LABEL,
      width: 300 + NODE_WIDTH + FRAME_PAD * 2,
      height: 200 + NODE_HEIGHT + FRAME_PAD * 2 + FRAME_LABEL,
    });
  });

  it("returns null for an empty group", () => {
    expect(frameAround("Round 1", [])).toBeNull();
  });
});
