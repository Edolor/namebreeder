export const PANEL_MIN = 300;
export const PANEL_MAX = 640;
export const PANEL_DEFAULT = 360;
const CLICK_SLOP = 3;

/** The panel sits on the right, so dragging its divider left by dx pixels widens it by dx. */
export function widthAfterDrag(start: number, dx: number): number {
  return Math.min(PANEL_MAX, Math.max(PANEL_MIN, start - dx));
}

/** A press that barely moved is a click on the divider, not a resize. */
export function isClick(dx: number): boolean {
  return Math.abs(dx) <= CLICK_SLOP;
}
