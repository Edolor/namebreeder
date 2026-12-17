import type { Candidate } from "@/lib/types";
import { validateOffspring } from "@/lib/names/validate";
import { generate } from "./client";
import { BREED_INSTRUCTIONS, SEED_INSTRUCTIONS, buildBreedInput, type BreedPromptInput } from "./prompts";
import { OffspringSchema } from "./schemas";

export type BreedInput = BreedPromptInput & { existing: string[] };
type Rejection = { name: string; reason: string };

const NAMES_PER_BREED = 4;
const ENOUGH_TO_SKIP_RETRY = 3;

/** Breeds two names into up to four checked offspring, asking once more if too few pass the checks. */
export async function breed(
  input: BreedInput,
  generateFn = generate,
): Promise<{ ok: true; names: Candidate[]; rejected: Rejection[]; rounds: number } | { ok: false; message: string }> {
  const accepted: Candidate[] = [];
  let rejected = input.rejected;
  const rejectedNow: Rejection[] = [];
  let rounds = 0;
  for (; rounds < 2 && accepted.length < ENOUGH_TO_SKIP_RETRY; rounds++) {
    const result = await generateFn({
      schema: OffspringSchema,
      name: "offspring",
      instructions: BREED_INSTRUCTIONS,
      input: buildBreedInput({ ...input, rejected }),
    });
    if (!result.ok) return { ok: false, message: "The names did not arrive. Try again." };
    const checked = validateOffspring(result.data.offspring, {
      existing: [...input.existing, ...accepted.map((c) => c.name)],
      rules: input.rules,
    });
    accepted.push(...checked.accepted);
    rejected = [...rejected, ...checked.rejected];
    rejectedNow.push(...checked.rejected);
  }
  if (accepted.length === 0) return { ok: false, message: "Those two would not mix. Try another pair." };
  return { ok: true, names: accepted.slice(0, NAMES_PER_BREED), rejected: rejectedNow, rounds };
}

const SEED_COUNT = 8;

/** Eight checked starter names for a new project. */
export async function seedNames(
  brief: string,
  generateFn = generate,
): Promise<{ ok: true; names: Candidate[] } | { ok: false; message: string }> {
  const result = await generateFn({ schema: OffspringSchema, name: "seeds", instructions: SEED_INSTRUCTIONS, input: `Brief: ${brief}` });
  if (!result.ok) return { ok: false, message: "The first names did not arrive. Try again." };
  const { accepted } = validateOffspring(result.data.offspring, { existing: [], rules: [] });
  if (accepted.length === 0) return { ok: false, message: "No usable names came back. Try rewording the brief." };
  return { ok: true, names: accepted.slice(0, SEED_COUNT).map((name) => ({ ...name, slot: "seed" })) };
}
