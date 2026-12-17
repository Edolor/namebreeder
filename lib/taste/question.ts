import type { NameRow, Trait } from "@/lib/types";
import { isKept } from "./taste";

const MIN_DECISIONS_BETWEEN_QUESTIONS = 4;
const MIN_NAMES_AGAINST = 2;
// Feel is what people find easiest to put into words, so it is asked about first.
const TRAIT_ORDER = ["feel:", "domain:", "form:"];

/** Returns a trait worth asking about when the latest decision goes against the person's own pattern. */
export function findConflict(input: { names: NameRow[]; changedId: string; decisionsSinceQuestion: number }): Trait | null {
  if (input.decisionsSinceQuestion < MIN_DECISIONS_BETWEEN_QUESTIONS) return null;
  const changed = input.names.find((name) => name.id === input.changedId);
  if (!changed || changed.status === "new") return null;
  const changedWasKept = isKept(changed.status);
  const others = input.names.filter((name) => name.id !== changed.id && name.status !== "new" && isKept(name.status) !== changedWasKept);
  const ordered = [...changed.traits].sort((a, b) => rank(a) - rank(b));
  return ordered.find((trait) => others.filter((name) => name.traits.includes(trait)).length >= MIN_NAMES_AGAINST) ?? null;
}

function rank(trait: Trait): number {
  return TRAIT_ORDER.findIndex((prefix) => trait.startsWith(prefix));
}
