import type { Rule, RuleKind } from "@/lib/types";

const MAX_RULES = 10;
const SYLLABLE_RANGE = { min: 1, max: 4 };

type RawRule = { kind: RuleKind; value: string; label: string };
type NewRule = Omit<Rule, "id" | "project_id">;

/**
 * Keeps only rules the app can trust and does not already have.
 * A new syllable limit replaces the old one, so callers delete the old row before saving.
 */
export function cleanRules(raw: RawRule[], existing: Rule[]): NewRule[] {
  const labels = new Set(existing.map((rule) => normaliseLabel(rule.label)));
  const kept: NewRule[] = [];
  for (const rule of raw) {
    const label = rule.label.trim();
    if (!label || labels.has(normaliseLabel(label))) continue;
    if (rule.kind === "max_syllables" && !isSyllableLimit(rule.value)) continue;
    labels.add(normaliseLabel(label));
    kept.push({ kind: rule.kind, value: rule.value.trim(), label });
  }
  return kept.slice(0, Math.max(0, MAX_RULES - existing.length));
}

function isSyllableLimit(value: string): boolean {
  const number = Number(value.trim());
  return Number.isInteger(number) && number >= SYLLABLE_RANGE.min && number <= SYLLABLE_RANGE.max;
}

function normaliseLabel(label: string): string {
  return label.trim().toLowerCase();
}
