"use client";

import { FilmCursor, onStage, useFilm, type Camera, type Cue, type Film } from "./film-engine";
import type { FilmProps } from "./film-describe";
import { CHILD_SLOTS, PARENTS, PARENT_SLOTS, ROUND_ONE } from "./film-data";
import { FilmCanvas, FilmCard, FilmFamily, FilmFrame, FilmGhost, FilmToolbar } from "./film-parts";

type State = { lifted: boolean; target: boolean; dropped: boolean; hatched: boolean; highlighted: boolean };

/** Before the drop the four parents sit mid-stage; after it the camera glides up to fit the new round. */
const CAM_BEFORE: Camera = { s: 0.88, ox: 149, oy: 210 };
export const CAM_AFTER: Camera = { s: 0.88, ox: 149, oy: 82 };

const EMBER = 1;
const HARBOR = 2;
const GRAB = { x: 52, y: 40 };
// Drop over Harbor's lower right, so its "Drop to mix" label and ring stay in view under the carried card.
const DROP = { x: PARENT_SLOTS[HARBOR].x + 180, y: PARENT_SLOTS[HARBOR].y + 140 };

const DOWN = 1420;
const UP = 3020;
const HATCH = 4300;

/** Where the next film starts: resting over Ashore. */
export const OVER_ASHORE = onStage(CAM_AFTER, { x: CHILD_SLOTS[0].x + 116, y: CHILD_SLOTS[0].y + 92 });

const cues: Cue<State>[] = [
  { at: DOWN, set: (s) => ({ ...s, lifted: true }) },
  { at: 2400, set: (s) => ({ ...s, target: true }) },
  { at: UP, set: (s) => ({ ...s, lifted: false, target: false, dropped: true }) },
  { at: HATCH, set: (s) => ({ ...s, hatched: true, highlighted: true }) },
  { at: 6700, set: (s) => ({ ...s, highlighted: false }) },
];

export const MIX_FILM: Film<State> = {
  duration: 8800,
  initial: { lifted: false, target: false, dropped: false, hatched: false, highlighted: false },
  from: { x: 1020, y: 590 },
  moves: [
    { at: 200, to: onStage(CAM_BEFORE, { x: PARENT_SLOTS[EMBER].x + GRAB.x, y: PARENT_SLOTS[EMBER].y + GRAB.y }), dur: 1050 },
    { at: 1660, to: onStage(CAM_BEFORE, DROP), dur: 1200, arc: -0.1 },
    // Step aside to watch the round hatch, then settle on Ashore, the name the last film keeps.
    { at: 3350, to: { x: 1080, y: 380 }, dur: 900, arc: 0.08 },
    { at: 6900, to: OVER_ASHORE, dur: 1150 },
  ],
  presses: [
    { at: DOWN, kind: "down" },
    { at: UP, kind: "up" },
  ],
  cues,
  drag: { start: DOWN + 40, end: UP, grab: GRAB, home: PARENT_SLOTS[EMBER], cam: CAM_BEFORE },
};

/** Film 2: pick Ember up, drop it on Harbor, and four new names hatch from the pair. */
export function FilmMix({ playing, onDone, boost }: FilmProps) {
  const { state, reduced, cursorRef, pressRef, ringRef, carryRef } = useFilm(MIX_FILM, playing, onDone);
  const cam = state.dropped ? CAM_AFTER : CAM_BEFORE;

  return (
    <div className="absolute inset-0 overflow-hidden">
      <FilmCanvas cam={cam}>
        <FilmFrame label="Starting names" cards={PARENT_SLOTS} />
        <FilmFrame label="Round 1 · Ember × Harbor" cards={CHILD_SLOTS} show={state.dropped} />
        {state.hatched && <FilmFamily parents={[PARENT_SLOTS[EMBER], PARENT_SLOTS[HARBOR]]} offspring={CHILD_SLOTS} cards={[...PARENT_SLOTS, ...CHILD_SLOTS]} highlighted={state.highlighted} />}
        {PARENTS.map((name, i) =>
          i === EMBER ? (
            <div key={name.name} ref={carryRef} className="absolute left-0 top-0 z-30">
              <FilmCard name={name} lifted={state.lifted} />
            </div>
          ) : (
            <FilmCard key={name.name} name={name} at={PARENT_SLOTS[i]} dropTarget={i === HARBOR && state.target} />
          ),
        )}
        {state.dropped && !state.hatched && CHILD_SLOTS.map((at, i) => <FilmGhost key={i} at={at} delay={i * 70} />)}
        {state.hatched && ROUND_ONE.map((name, i) => <FilmCard key={name.name} name={name} at={CHILD_SLOTS[i]} hatch={i * 110} />)}
      </FilmCanvas>
      <FilmToolbar zoom={cam.s} center={600} />
      <FilmCursor cursorRef={cursorRef} pressRef={pressRef} ringRef={ringRef} boost={boost} hidden={reduced} />
    </div>
  );
}
