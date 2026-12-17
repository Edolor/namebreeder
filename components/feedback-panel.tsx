"use client";

import type { Rule } from "@/lib/types";
import { SayWhy } from "./say-why";
import type { Question } from "./use-feedback";

type Props = {
  question: Question | null;
  rules: Rule[];
  onAnswer: (text: string) => Promise<string | null>;
  onSkip: () => void;
  onRemoveRule: (id: string) => void;
};

const wordButton = "font-semibold underline-offset-4 hover:underline";

export function FeedbackPanel({ question, rules, onAnswer, onSkip, onRemoveRule }: Props) {
  return (
    <>
      {question && (
        <section className="flex flex-col gap-3 rounded border border-foreground bg-primary p-4 animate-in fade-in duration-200">
          <p className="font-semibold">{question.question}</p>
          <div className="flex flex-wrap gap-2">
            {[question.optionA, question.optionB].map((option) => (
              <button key={option} className="rounded border border-foreground bg-card px-3 py-1 text-sm font-semibold" onClick={() => onAnswer(option)}>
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
      {rules.length > 0 && (
        <section>
          <h3 className="text-sm font-semibold text-muted-foreground">Your rules</h3>
          <ul className="mt-2 flex flex-col gap-1">
            {rules.map((rule) => (
              <li key={rule.id} className="flex items-baseline justify-between gap-3">
                <span>{rule.label}</span>
                <button className={`text-sm ${wordButton}`} onClick={() => onRemoveRule(rule.id)}>
                  Remove
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
