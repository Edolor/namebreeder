import type { Candidate } from "@/lib/types";
import saved from "./pairs.json";
import { pairKey } from "./parents";

// JSON imports type every field as a plain string; pairs.test.ts checks the file holds valid names.
export const LANDING_PAIRS = saved as Record<string, Candidate[]>;

/** The saved offspring for two landing names, or null when that pair was not bred in advance. */
export function landingOffspring(a: string, b: string): Candidate[] | null {
  return LANDING_PAIRS[pairKey(a, b)] ?? null;
}

export type StarterKey = { pair: string; name: string };

/** Looks starred landing names up in the saved pairs, so nothing a browser invents reaches a project. */
export function resolveStarterKeys(keys: StarterKey[]): Candidate[] {
  const found: Candidate[] = [];
  for (const key of keys) {
    const match = LANDING_PAIRS[key.pair]?.find((candidate) => candidate.name === key.name);
    if (match && !found.includes(match)) found.push(match);
  }
  return found;
}
