import { landingOffspring } from "@/lib/landing/pairs";
import { LANDING_PARENTS } from "@/lib/landing/parents";
import type { Candidate } from "@/lib/types";
import { NODE_HEIGHT, NODE_WIDTH } from "@/lib/canvas/layout";
import type { Pt } from "./film-engine";

/** A name as the films show it: the card's words plus its best domain. */
export type FilmName = { name: string; story: string; kind: string; domain: string; checked: number };

const KIND: Record<Candidate["slot"], string> = {
  seed: "Starting name",
  meaning: "Close in meaning",
  sound: "Close in sound",
  wildcard: "A bold leap",
  outlier: "Tests your taste",
};

const DOMAINS: Record<string, [string, number]> = {
  Juniper: ["juniper.studio", 4],
  Ember: ["emberstudio.app", 3],
  Harbor: ["harbor.app", 3],
  Pixel: ["pixelhq.dev", 5],
  Ashore: ["ashore.app", 3],
  Beacon: ["beaconhq.dev", 4],
  Hearth: ["hearth.dev", 3],
  Tempest: ["tempestapp.com", 5],
};

function toFilm(candidate: Candidate): FilmName {
  const [domain, checked] = DOMAINS[candidate.name] ?? [`${candidate.name.toLowerCase()}.app`, 3];
  return { name: candidate.name, story: candidate.story, kind: KIND[candidate.slot], domain, checked };
}

/** The four landing names, as on the board below the hero. */
export const PARENTS: FilmName[] = LANDING_PARENTS.map(toFilm);

/** What Ember and Harbor were bred into ahead of time: Ashore, Beacon, Hearth and Tempest. */
export const ROUND_ONE: FilmName[] = (landingOffspring("Ember", "Harbor") ?? []).map(toFilm);

/** Four more starting names for a calm software studio, so the first film fills the eight slots. */
export const STARTERS: FilmName[] = [
  ...PARENTS,
  { name: "Stillwater", story: "Calm water that runs deep.", kind: KIND.seed, domain: "stillwater.dev", checked: 4 },
  { name: "Lantern", story: "A small light you carry with you.", kind: KIND.seed, domain: "lanternhq.com", checked: 5 },
  { name: "Meadow", story: "Open ground where things grow slowly.", kind: KIND.seed, domain: "meadow.studio", checked: 3 },
  { name: "Driftwood", story: "Wood the sea has smoothed over years.", kind: KIND.seed, domain: "driftwood.app", checked: 3 },
];

const GAP_X = 32;
const GAP_Y = 40;
/** Room between a batch and the round bred from it: frame, label and the × join. */
const ROUND_GAP = 148;

/** Card slots on the canvas, in world pixels, laid out like the board: rows of four. */
export const slot = (column: number, row: number): Pt => ({ x: column * (NODE_WIDTH + GAP_X), y: row * (NODE_HEIGHT + GAP_Y) });

/** The four parents in a row, and the round of four hatched beneath them. */
export const PARENT_SLOTS: Pt[] = [0, 1, 2, 3].map((i) => slot(i, 0));
export const CHILD_SLOTS: Pt[] = [0, 1, 2, 3].map((i) => ({ x: slot(i, 0).x, y: NODE_HEIGHT + ROUND_GAP }));
