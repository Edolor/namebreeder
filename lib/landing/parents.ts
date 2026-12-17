import type { Candidate } from "@/lib/types";

/** The four names the landing page starts from; their pairs are bred in advance into pairs.json. */
export const LANDING_PARENTS: Candidate[] = [
  { name: "Juniper", story: "A hardy evergreen with berries.", slot: "seed", traits: ["domain:nature", "feel:calm", "form:real"] },
  { name: "Ember", story: "The glow that outlasts the flame.", slot: "seed", traits: ["domain:light", "feel:warm", "form:real"] },
  { name: "Harbor", story: "A safe place to arrive.", slot: "seed", traits: ["domain:place", "feel:calm", "form:real"] },
  { name: "Pixel", story: "The smallest piece of a picture.", slot: "seed", traits: ["domain:object", "feel:playful", "form:real"] },
];

export function pairKey(a: string, b: string): string {
  return [a, b].sort((x, y) => x.localeCompare(y)).join("+");
}
