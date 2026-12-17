import { describe, expect, it } from "vitest";
import { NODE_HEIGHT, NODE_WIDTH } from "./layout";
import { isBlocked, parentPath } from "./route";

const parent = { x: 0, y: 0 };
const join = { x: NODE_WIDTH / 2, y: NODE_HEIGHT * 3 };

describe("isBlocked", () => {
  it("sees a card sitting between a parent and the join", () => {
    expect(isBlocked(parent, join, [{ x: 0, y: NODE_HEIGHT + 40 }])).toBe(true);
  });

  it("ignores cards off to the side", () => {
    expect(isBlocked(parent, join, [{ x: NODE_WIDTH * 2, y: NODE_HEIGHT + 40 }])).toBe(false);
  });
});

describe("parentPath", () => {
  it("runs down the gap beside the parent when a card is in the way", () => {
    const path = parentPath(parent, join, [{ x: 0, y: NODE_HEIGHT + 40 }]);
    expect(path).toContain(`L ${NODE_WIDTH + 16} `);
  });

  it("is a single curve when nothing is in the way", () => {
    expect(parentPath(parent, join, [])).toMatch(/^M [\d.]+ [\d.]+ C /);
  });
});
