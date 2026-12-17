import { describe, expect, it } from "vitest";
import { menuItems } from "./context-menu";

const ids = (items: { id: string }[]) => items.map((item) => item.id);

describe("menuItems", () => {
  it("offers the view tools on empty canvas, and Tidy up only when cards were moved", () => {
    expect(ids(menuItems(null, { canTidy: false }))).toEqual(["fit", "zoomIn", "zoomOut"]);
    expect(ids(menuItems(null, { canTidy: true }))).toEqual(["fit", "zoomIn", "zoomOut", "tidy"]);
  });

  it("offers keep, pass and mix on a fresh name", () => {
    expect(ids(menuItems("new", { canTidy: false }))).toEqual(["open", "mix", "keep", "pass"]);
  });

  it("lets a kept name be crowned or undone, and never offers to keep it twice", () => {
    expect(ids(menuItems("starred", { canTidy: false }))).toEqual(["open", "mix", "crown", "unkeep", "pass"]);
  });

  it("lets a passed name come back", () => {
    expect(ids(menuItems("killed", { canTidy: false }))).toEqual(["open", "mix", "keep", "restore"]);
  });

  it("does not offer to crown the name that already won", () => {
    expect(ids(menuItems("crowned", { canTidy: false }))).toEqual(["open", "mix"]);
  });
});
