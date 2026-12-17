export const NODE_WIDTH = 232;
export const NODE_HEIGHT = 156;
const GAP_X = 32;
const GAP_Y = 40;
const GENERATION_GAP = 120;
const SEED_COLUMNS = 4;
const SMALL_SET_COLUMNS = 2;

export type LayoutInput = { id: string; parent_a: string | null; parent_b: string | null; created_at: string };
export type Point = { x: number; y: number };

/**
 * Places every name on the canvas from its lineage: starting names in a grid, and each bred
 * batch in a row centred under its two parents, moved down until it overlaps nothing.
 * Positions the person dragged by hand win.
 */
export function layoutNames(names: LayoutInput[], moved: Record<string, Point> = {}): Record<string, Point> {
  // Names saved together share a timestamp, so the id breaks ties and the board looks the same on every load.
  const ordered = [...names].sort((a, b) => a.created_at.localeCompare(b.created_at) || a.id.localeCompare(b.id));
  const ids = new Set(ordered.map((name) => name.id));
  const positions: Record<string, Point> = {};
  const placed: Point[] = [];
  let seedCount = 0;
  const seedTotal = ordered.filter((name) => !name.parent_a || !ids.has(name.parent_a)).length;
  const columns = seedTotal <= 4 ? SMALL_SET_COLUMNS : SEED_COLUMNS;

  const isFree = (point: Point) =>
    placed.every((other) => Math.abs(other.x - point.x) >= NODE_WIDTH + GAP_X / 2 || Math.abs(other.y - point.y) >= NODE_HEIGHT + GAP_Y / 2);
  // A name moved by hand keeps its spot without pushing the others out of theirs.
  const place = (id: string, point: Point) => {
    positions[id] = moved[id] ?? point;
    if (!moved[id]) placed.push(point);
  };

  for (const batch of batchesOf(ordered)) {
    const [first] = batch;
    const hasParents = first.parent_a && first.parent_b && ids.has(first.parent_a) && ids.has(first.parent_b);
    if (!hasParents) {
      for (const name of batch) {
        let point: Point;
        do {
          point = { x: (seedCount % columns) * (NODE_WIDTH + GAP_X), y: Math.floor(seedCount / columns) * (NODE_HEIGHT + GAP_Y) };
          seedCount += 1;
        } while (!isFree(point));
        place(name.id, point);
      }
      continue;
    }
    const a = positions[first.parent_a!];
    const b = positions[first.parent_b!];
    const rowWidth = batch.length * NODE_WIDTH + (batch.length - 1) * GAP_X;
    let start = { x: (a.x + b.x) / 2 + NODE_WIDTH / 2 - rowWidth / 2, y: Math.max(a.y, b.y) + NODE_HEIGHT + GENERATION_GAP };
    const rowAt = (origin: Point) => batch.map((_, i) => ({ x: origin.x + i * (NODE_WIDTH + GAP_X), y: origin.y }));
    while (!rowAt(start).every(isFree)) start = { x: start.x, y: start.y + NODE_HEIGHT + GAP_Y };
    rowAt(start).forEach((point, i) => place(batch[i].id, point));
  }
  return positions;
}

function batchesOf(names: LayoutInput[]): LayoutInput[][] {
  const batches: LayoutInput[][] = [];
  for (const name of names) {
    const key = batchKey(name);
    const last = batches.at(-1);
    if (last && key !== null && batchKey(last[0]) === key) last.push(name);
    else batches.push([name]);
  }
  return batches;
}

// Names bred together share parents and were saved within the same second.
function batchKey(name: LayoutInput): string | null {
  if (!name.parent_a || !name.parent_b) return null;
  return `${name.parent_a}|${name.parent_b}|${name.created_at.slice(0, 19)}`;
}

const SEARCH_STEP = 24;
const SEARCH_RINGS = 40;

/** The closest spot to `point` where a card covers no other card, searched in widening rings. */
export function nearestFree(point: Point, others: Point[]): Point {
  const clear = (p: Point) => others.every((o) => Math.abs(o.x - p.x) >= NODE_WIDTH + 8 || Math.abs(o.y - p.y) >= NODE_HEIGHT + 8);
  if (clear(point)) return point;
  for (let ring = 1; ring <= SEARCH_RINGS; ring++) {
    const r = ring * SEARCH_STEP;
    const candidates: Point[] = [];
    for (let i = -ring; i <= ring; i++) {
      candidates.push({ x: point.x + i * SEARCH_STEP, y: point.y - r }, { x: point.x + i * SEARCH_STEP, y: point.y + r });
      candidates.push({ x: point.x - r, y: point.y + i * SEARCH_STEP }, { x: point.x + r, y: point.y + i * SEARCH_STEP });
    }
    const free = candidates.filter(clear).sort((a, b) => Math.hypot(a.x - point.x, a.y - point.y) - Math.hypot(b.x - point.x, b.y - point.y));
    if (free.length) return free[0];
  }
  return point;
}
