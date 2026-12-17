import { NODE_HEIGHT, NODE_WIDTH, type Point } from "./layout";

export const FRAME_PAD = 14;
export const FRAME_LABEL = 22;

export type Frame = { label: string; x: number; y: number; width: number; height: number };

/** A labelled box around one batch of cards, so the canvas reads as rounds instead of loose cards. */
export function frameAround(label: string, cards: Point[]): Frame | null {
  if (!cards.length) return null;
  const left = Math.min(...cards.map((card) => card.x));
  const top = Math.min(...cards.map((card) => card.y));
  const right = Math.max(...cards.map((card) => card.x + NODE_WIDTH));
  const bottom = Math.max(...cards.map((card) => card.y + NODE_HEIGHT));
  return {
    label,
    x: left - FRAME_PAD,
    y: top - FRAME_PAD - FRAME_LABEL,
    width: right - left + FRAME_PAD * 2,
    height: bottom - top + FRAME_PAD * 2 + FRAME_LABEL,
  };
}
