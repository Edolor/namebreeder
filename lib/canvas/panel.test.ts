import { describe, expect, it } from "vitest";
import { PANEL_MAX, PANEL_MIN, isClick, widthAfterDrag } from "./panel";

describe("widthAfterDrag", () => {
  it("grows the panel when the divider moves left", () => {
    expect(widthAfterDrag(360, -40)).toBe(400);
  });

  it("stays between the narrowest and widest sizes", () => {
    expect(widthAfterDrag(360, 500)).toBe(PANEL_MIN);
    expect(widthAfterDrag(360, -900)).toBe(PANEL_MAX);
  });
});

describe("isClick", () => {
  it("treats a tiny wobble as a click and a real move as a drag", () => {
    expect(isClick(2)).toBe(true);
    expect(isClick(-2)).toBe(true);
    expect(isClick(12)).toBe(false);
  });
});
