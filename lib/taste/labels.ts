import type { Trait } from "@/lib/types";

const FORM_LABELS: Record<string, string> = { real: "Real words", compound: "Compound names", invented: "Invented names" };

/** How a trait reads in a sentence, such as "Calm names" or "Real words". */
export function traitLabel(trait: Trait): string {
  const [group, word] = trait.split(":");
  if (group === "form") return FORM_LABELS[word];
  return `${word[0].toUpperCase()}${word.slice(1)} names`;
}
