import { NODE_HEIGHT, NODE_WIDTH, type Point } from "./layout";

// Half the gap between card columns: a line here never touches a card.
const GUTTER = 16;
const TURN = 8;
const STEP_DOWN = 20;

export function curve(from: Point, to: Point): string {
  const bend = Math.max(24, (to.y - from.y) / 2);
  return `M ${from.x} ${from.y} C ${from.x} ${from.y + bend}, ${to.x} ${to.y - bend}, ${to.x} ${to.y}`;
}

/** Whether any card sits in the parent's column between its bottom edge and the join. */
export function isBlocked(parent: Point, join: Point, cards: Point[]): boolean {
  const top = parent.y + NODE_HEIGHT;
  return cards.some((card) => card.x < parent.x + NODE_WIDTH && card.x + NODE_WIDTH > parent.x && card.y + NODE_HEIGHT > top && card.y < join.y);
}

/** A line from a parent down to the join that steps into the gutter beside it when a card is in the way. */
export function parentPath(parent: Point, join: Point, cards: Point[]): string {
  const start = { x: parent.x + NODE_WIDTH / 2, y: parent.y + NODE_HEIGHT };
  if (!isBlocked(parent, join, cards)) return curve(start, join);
  const lane = parent.x + NODE_WIDTH + GUTTER;
  const across = start.y + STEP_DOWN;
  const lowest = Math.max(...cards.filter((card) => card.x < lane && card.x + NODE_WIDTH > parent.x && card.y < join.y).map((card) => card.y + NODE_HEIGHT));
  const exit = Math.min(join.y - 24, lowest + STEP_DOWN);
  return [
    `M ${start.x} ${start.y}`,
    `L ${start.x} ${across - TURN}`,
    `Q ${start.x} ${across} ${start.x + TURN} ${across}`,
    `L ${lane - TURN} ${across}`,
    `Q ${lane} ${across} ${lane} ${across + TURN}`,
    `L ${lane} ${exit}`,
    curve({ x: lane, y: exit }, join).replace(/^M [\d.-]+ [\d.-]+ /, ""),
  ].join(" ");
}
