import type { NameRow, Status, Trait } from "@/lib/types";

export type TraitStat = { trait: Trait; kept: number; killed: number; verdict: "early" | "likes" | "dislikes" | "mixed" };

const MIN_DECISIONS = 3;
const LIKES_AT = 0.75;
const DISLIKES_AT = 0.25;

export function isKept(status: Status): boolean {
  return status === "starred" || status === "crowned";
}

/** Counts what starring and killing say about each trait, most decided first. Undecided names say nothing. */
export function computeTaste(names: Pick<NameRow, "status" | "traits">[]): TraitStat[] {
  const counts = new Map<Trait, { kept: number; killed: number }>();
  for (const { status, traits } of names) {
    if (status === "new") continue;
    for (const trait of traits) {
      const count = counts.get(trait) ?? { kept: 0, killed: 0 };
      if (isKept(status)) count.kept += 1;
      else count.killed += 1;
      counts.set(trait, count);
    }
  }
  return [...counts.entries()]
    .map(([trait, { kept, killed }]) => ({ trait, kept, killed, verdict: verdictFor(kept, killed) }))
    .sort((a, b) => b.kept + b.killed - (a.kept + a.killed));
}

function verdictFor(kept: number, killed: number): TraitStat["verdict"] {
  const decisions = kept + killed;
  if (decisions < MIN_DECISIONS) return "early";
  const share = kept / decisions;
  if (share >= LIKES_AT) return "likes";
  if (share <= DISLIKES_AT) return "dislikes";
  return "mixed";
}
