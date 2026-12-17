import { describe, expect, it } from "vitest";
import { layoutNames, nearestFree, NODE_HEIGHT, NODE_WIDTH, type LayoutInput } from "./layout";

let clock = 0;
const node = (id: string, parents: [string, string] | null = null, at?: string): LayoutInput => ({
  id,
  parent_a: parents?.[0] ?? null,
  parent_b: parents?.[1] ?? null,
  created_at: at ?? `2026-12-17T10:00:${String(clock++).padStart(2, "0")}`,
});

const overlaps = (a: { x: number; y: number }, b: { x: number; y: number }) =>
  Math.abs(a.x - b.x) < NODE_WIDTH && Math.abs(a.y - b.y) < NODE_HEIGHT;

describe("layoutNames", () => {
  it("places starting names in a grid without overlap", () => {
    const seeds = Array.from({ length: 8 }, (_, i) => node(`s${i}`));
    const positions = layoutNames(seeds);
    const all = Object.values(positions);
    expect(all).toHaveLength(8);
    all.forEach((a, i) => all.slice(i + 1).forEach((b) => expect(overlaps(a, b)).toBe(false)));
  });

  it("puts a bred batch below its parents, centred between them", () => {
    const a = node("a");
    const b = node("b");
    const kids = ["k1", "k2", "k3", "k4"].map((id) => node(id, ["a", "b"], "2026-12-17T11:00:00"));
    const positions = layoutNames([a, b, ...kids]);
    const parentsMid = (positions.a.x + positions.b.x) / 2;
    const kidsMid = (positions.k1.x + positions.k4.x) / 2;
    expect(kidsMid).toBeCloseTo(parentsMid);
    expect(positions.k1.y).toBeGreaterThan(positions.a.y + NODE_HEIGHT);
  });

  it("never lets a later batch land on an earlier one", () => {
    const seeds = ["a", "b", "c", "d"].map((id) => node(id));
    const first = ["x1", "x2", "x3", "x4"].map((id) => node(id, ["a", "b"], "2026-12-17T11:00:00"));
    const second = ["y1", "y2", "y3", "y4"].map((id) => node(id, ["a", "b"], "2026-12-17T11:05:00"));
    const all = Object.values(layoutNames([...seeds, ...first, ...second]));
    all.forEach((a, i) => all.slice(i + 1).forEach((b) => expect(overlaps(a, b)).toBe(false)));
  });

  it("gives every round its own row below all earlier rounds, in the order they were bred", () => {
    const seeds = ["a", "b", "c", "d", "e", "f", "g", "h"].map((id) => node(id));
    const first = ["x1", "x2"].map((id) => node(id, ["a", "b"], "2026-12-17T11:00:00"));
    const second = ["y1", "y2"].map((id) => node(id, ["c", "d"], "2026-12-17T11:05:00"));
    const third = ["z1", "z2", "z3", "z4"].map((id) => node(id, ["x1", "y2"], "2026-12-17T11:10:00"));
    const p = layoutNames([...seeds, ...first, ...second, ...third]);
    const bottomOf = (ids: string[]) => Math.max(...ids.map((id) => p[id].y)) + NODE_HEIGHT;
    expect(p.y1.y).toBeGreaterThan(bottomOf(["x1", "x2"]));
    expect(p.z1.y).toBeGreaterThan(bottomOf(["y1", "y2"]));
    expect(new Set(["x1", "x2"].map((id) => p[id].y)).size).toBe(1);
  });

  it("puts four or fewer starting names in two columns so they stay large", () => {
    const positions = layoutNames(["a", "b", "c", "d"].map((id) => node(id)));
    expect(new Set(Object.values(positions).map((p) => p.x)).size).toBe(2);
  });

  it("leaves other names where they were when one is moved by hand", () => {
    const names = ["a", "b", "c", "d", "e"].map((id) => node(id));
    const before = layoutNames(names);
    const after = layoutNames(names, { a: before.c });
    expect(after.b).toEqual(before.b);
    expect(after.c).toEqual(before.c);
  });

  it("moves a crowded batch further down, still centred under its parents", () => {
    const seeds = ["a", "b"].map((id) => node(id));
    const first = ["x1", "x2"].map((id) => node(id, ["a", "b"], "2026-12-17T11:00:00"));
    const second = ["y1", "y2"].map((id) => node(id, ["a", "b"], "2026-12-17T11:05:00"));
    const p = layoutNames([...seeds, ...first, ...second]);
    expect((p.y1.x + p.y2.x) / 2).toBeCloseTo((p.x1.x + p.x2.x) / 2);
    expect(p.y1.y).toBeGreaterThan(p.x1.y);
  });

  it("lays out names saved in the same instant the same way, whatever order they arrive in", () => {
    const same = "2026-12-17T09:00:00";
    const names = ["c", "a", "d", "b"].map((id) => node(id, null, same));
    expect(layoutNames(names)).toEqual(layoutNames([...names].reverse()));
  });

  it("treats a name whose parents are gone as a starting name", () => {
    const positions = layoutNames([node("orphan", ["missing1", "missing2"])]);
    expect(positions.orphan).toEqual({ x: 0, y: 0 });
  });

  it("honours positions the person dragged a name to", () => {
    const positions = layoutNames([node("a"), node("b")], { a: { x: 900, y: 40 } });
    expect(positions.a).toEqual({ x: 900, y: 40 });
  });
});

describe("nearestFree", () => {
  it("keeps a spot that overlaps nothing", () => {
    expect(nearestFree({ x: 1000, y: 1000 }, [{ x: 0, y: 0 }])).toEqual({ x: 1000, y: 1000 });
  });

  it("slides a card off one it would cover", () => {
    const other = { x: 0, y: 0 };
    const spot = nearestFree({ x: 40, y: 20 }, [other]);
    expect(overlaps(spot, other)).toBe(false);
    expect(Math.hypot(spot.x - 40, spot.y - 20)).toBeLessThan(NODE_WIDTH + 60);
  });
});
