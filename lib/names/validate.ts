import type { Candidate, Rule } from "@/lib/types";
import { isTooSimilar } from "./similar";
import { countSyllables } from "./syllables";

const MAX_NAME_LENGTH = 20;
const MAX_WORDS = 2;
const ALLOWED_CHARACTERS = /^[\p{L}' -]+$/u;
// The model sometimes returns the slot label in the name field and the real name in the story.
const SLOT_LABELS = new Set(["seed", "meaning", "sound", "wildcard", "outlier"]);

type Context = { existing: string[]; rules: Pick<Rule, "kind" | "value">[] };
type Rejection = { name: string; reason: string };

/**
 * Splits AI candidates into names safe to show and names to send back with a reason.
 * `existing` must include killed names, so a name the person rejected never returns.
 */
export function validateOffspring(
  candidates: Candidate[],
  context: Context,
): { accepted: Candidate[]; rejected: Rejection[] } {
  const accepted: Candidate[] = [];
  const rejected: Rejection[] = [];
  for (const candidate of candidates) {
    const name = candidate.name.trim();
    const taken = [...context.existing, ...accepted.map((c) => c.name)];
    const reason = findProblem(name, taken, context.rules);
    if (reason) rejected.push({ name: candidate.name, reason });
    else accepted.push({ ...candidate, name });
  }
  return { accepted, rejected };
}

function findProblem(name: string, taken: string[], rules: Context["rules"]): string | null {
  if (!name) return "empty";
  if (name.length > MAX_NAME_LENGTH) return `longer than ${MAX_NAME_LENGTH} characters`;
  const wordCount = name.split(/\s+/).length;
  if (wordCount > MAX_WORDS) return `more than ${MAX_WORDS} words`;
  if (!ALLOWED_CHARACTERS.test(name)) return "uses characters other than letters";
  if (SLOT_LABELS.has(name.toLowerCase())) return "is a slot label, not a name";
  const match = taken.find((other) => isTooSimilar(name, other));
  if (match) return `too close to ${match}`;
  for (const rule of rules) {
    if (rule.kind === "max_syllables" && countSyllables(name) > Number(rule.value)) {
      return `more than ${rule.value} syllables`;
    }
    if (rule.kind === "one_word" && wordCount > 1) return "more than one word";
  }
  return null;
}
