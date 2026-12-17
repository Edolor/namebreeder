import { z } from "zod";
import { TRAITS } from "@/lib/types";

// Strict structured output needs every field present, so absent values are null, never optional.
export const OffspringSchema = z.object({
  offspring: z
    .array(
      z.object({
        name: z.string(),
        story: z.string().max(120),
        slot: z.enum(["seed", "meaning", "sound", "wildcard", "outlier"]),
        traits: z.array(z.enum(TRAITS)).min(2).max(5),
      }),
    )
    .min(1)
    .max(8),
});

export const RulesSchema = z.object({
  rules: z
    .array(
      z.object({
        kind: z.enum(["max_syllables", "one_word", "avoid", "prefer"]),
        value: z.string(),
        label: z.string(),
      }),
    )
    .max(2),
});

export const QuestionSchema = z.object({ question: z.string(), optionA: z.string(), optionB: z.string() });

export const OriginSchema = z.object({ plain: z.string().nullable(), quote: z.string().nullable() });

export const ReasonSchema = z.object({ reason: z.string() });
