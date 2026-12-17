export const TRAITS = [
  "domain:nature", "domain:food", "domain:place", "domain:craft", "domain:light",
  "domain:motion", "domain:people", "domain:myth", "domain:object", "domain:idea",
  "feel:calm", "feel:bold", "feel:playful", "feel:warm", "feel:sharp", "feel:elegant",
  "form:real", "form:compound", "form:invented",
] as const;
export type Trait = (typeof TRAITS)[number];
export type Slot = "seed" | "meaning" | "sound" | "wildcard" | "outlier";
export type Status = "new" | "starred" | "killed" | "crowned";
export type RuleKind = "max_syllables" | "one_word" | "avoid" | "prefer";
export type Candidate = { name: string; story: string; slot: Slot; traits: Trait[] };
export type NameRow = Candidate & {
  id: string; project_id: string; status: Status; parent_a: string | null;
  parent_b: string | null; origin: Origin | null; decided_at: string | null; created_at: string;
};
export type Rule = { id: string; project_id: string; kind: RuleKind; value: string; label: string };
export type Picture = { url: string; author: string; licence: string; licenceUrl: string | null; pageUrl: string };
export type Origin =
  | { found: true; plain: string | null; source: string; wiktionaryUrl: string; picture: Picture | null }
  | { found: false };
