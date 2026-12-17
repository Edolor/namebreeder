"use client";

import { useState } from "react";
import type { Rule, Trait } from "@/lib/types";
import { send } from "./use-names";

export type Question = { nameId: string; question: string; optionA: string; optionB: string };

/** Rules learned from the person's words, and the one open question, if any. */
export function useFeedback(projectId: string, initialRules: Rule[]) {
  const [rules, setRules] = useState(initialRules);
  const [question, setQuestion] = useState<Question | null>(null);

  async function sayWhy(nameId: string | null, text: string, asked: string | null): Promise<string> {
    const result = await send<{ rules: Rule[] }>("/api/feedback", "POST", { projectId, nameId, text, question: asked });
    if (!result.ok) return result.message;
    if (result.data.rules.length === 0) return "Saved. I couldn't turn that into a rule.";
    setRules((current) => [
      ...current.filter((rule) => !(rule.kind === "max_syllables" && result.data.rules.some((fresh) => fresh.kind === "max_syllables"))),
      ...result.data.rules,
    ]);
    return `New rule: ${result.data.rules.map((rule) => rule.label).join(", ")}`;
  }

  async function ask(nameId: string, trait: Trait): Promise<string | null> {
    if (question) return null;
    const result = await send<Omit<Question, "nameId">>("/api/question", "POST", { projectId, nameId, trait });
    if (!result.ok) return null;
    setQuestion({ nameId, ...result.data });
    return result.data.question;
  }

  async function removeRule(id: string) {
    const before = rules;
    setRules((current) => current.filter((rule) => rule.id !== id));
    const result = await send(`/api/rules/${id}`, "DELETE", {});
    if (!result.ok) setRules(before);
  }

  return { rules, question, setQuestion, sayWhy, ask, removeRule };
}
