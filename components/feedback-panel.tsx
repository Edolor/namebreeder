"use client";

import type { Rule } from "@/lib/types";
import { SayWhy } from "./say-why";
import type { Question } from "./use-feedback";

type Props = {
  question: Question | null;
  onAnswer: (text: string) => Promise<string | null>;
  onSkip: () => void;
};

const wordButton = "font-medium text-muted-foreground hover:text-foreground";

export function FeedbackPanel({ question, onAnswer, onSkip }: Props) {
  return (
    <>
      {question && (
        <section className="flex flex-col gap-3 rounded-2xl bg-accent p-4 animate-hatch">
          <p className="text-xs font-semibold uppercase tracking-wide text-accent-foreground">A quick question</p>
          <p className="font-medium">{question.question}</p>
          <div className="flex flex-wrap gap-2">
            {[question.optionA, question.optionB].map((option) => (
              <button key={option} className="rounded-lg bg-card px-3 py-1.5 text-sm font-medium shadow-card hover:bg-primary hover:text-primary-foreground" onClick={() => onAnswer(option)}>
                {option}
              </button>
            ))}
          </div>
          <SayWhy onSend={onAnswer} placeholder="Or in your own words" />
          <button className={`self-start text-sm ${wordButton}`} onClick={onSkip}>
            Skip
          </button>
        </section>
      )}
    </>
  );
}

/** What the board has learned to follow. Always shown, so people know rules exist before they have one. */
export function RulesList({ rules, onRemoveRule }: { rules: Rule[]; onRemoveRule: (id: string) => void }) {
  return (
    <section>
      <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Rules every batch follows</h3>
      {rules.length === 0 ? (
        <p className="mt-2 rounded-lg bg-secondary px-3 py-2 text-[13px] text-muted-foreground">
          None yet. Click a name and tell it why you like it or not, for example &ldquo;two syllables at most&rdquo;. Clear wishes become rules here.
        </p>
      ) : (
        <ul className="mt-2 flex flex-col gap-1">
          {rules.map((rule) => (
            <li key={rule.id} className="flex items-center justify-between gap-3 rounded-lg bg-secondary px-3 py-2 text-sm">
              <span>{rule.label}</span>
              <button className={`text-sm ${wordButton}`} onClick={() => onRemoveRule(rule.id)}>
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
