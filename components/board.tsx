"use client";

import { DragDropProvider } from "@dnd-kit/react";
import { KeyboardSensor, PointerActivationConstraints, PointerSensor } from "@dnd-kit/dom";
import { useState } from "react";
import type { NameRow, Rule } from "@/lib/types";
import { CrownBanner } from "./crown-banner";
import { FeedbackPanel } from "./feedback-panel";
import { SayWhy } from "./say-why";
import { useFeedback } from "./use-feedback";
import { NameCard } from "./name-card";
import { OriginView } from "./origin-view";
import { TastePanel } from "./taste-panel";
import { useNames } from "./use-names";

const HATCH_COUNT = 4;
const sensors = [
  PointerSensor.configure({
    activationConstraints: (event) =>
      event.pointerType === "touch"
        ? [new PointerActivationConstraints.Delay({ value: 200, tolerance: 10 })]
        : [new PointerActivationConstraints.Distance({ value: 8 })],
  }),
  KeyboardSensor,
];

type Props = { projectId: string; initialNames: NameRow[]; initialRules: Rule[] };

export function Board({ projectId, initialNames, initialRules }: Props) {
  const { names, hatching, message, setStatus, breedPair, originState, crown, crownReason, loadOrigin } = useNames(projectId, initialNames);
  const feedback = useFeedback(projectId, initialRules);
  const [openSayWhy, setOpenSayWhy] = useState<string | null>(null);
  const [pairingId, setPairingId] = useState<string | null>(null);

  const byId = new Map(names.map((name) => [name.id, name.name]));
  const alive = names.filter((name) => name.status !== "killed").sort((a, b) => b.created_at.localeCompare(a.created_at));
  const killed = names.filter((name) => name.status === "killed");
  const hatched = alive.filter((name) => name.slot !== "seed").slice(0, HATCH_COUNT);
  const rest = alive.filter((name) => !hatched.includes(name));
  const winner = names.find((name) => name.status === "crowned");
  const pairingName = pairingId ? (byId.get(pairingId) ?? null) : null;

  function pressBreedWith(id: string) {
    if (!pairingId) return setPairingId(id);
    if (pairingId !== id) breedPair(pairingId, id);
    setPairingId(null);
  }

  const card = (name: NameRow) => (
    <NameCard
      key={name.id}
      name={name}
      parents={name.parent_a && name.parent_b ? `${byId.get(name.parent_a) ?? "?"} × ${byId.get(name.parent_b) ?? "?"}` : null}
      pairingWith={pairingId && pairingId !== name.id ? pairingName : null}
      isPairingSource={pairingId === name.id}
      onStatus={async (status) => {
        const result = await setStatus(name.id, status);
        if (result?.conflict) feedback.ask(name.id, result.conflict);
      }}
      onBreedWith={() => pressBreedWith(name.id)}
      onCrown={() => crown(name.id)}
    >
      {(name.status === "starred" || name.status === "crowned") && (
        <OriginView
          name={name.name}
          story={name.story}
          origin={name.origin}
          loading={originState[name.id]?.loading ?? false}
          message={originState[name.id]?.message ?? null}
          onLoad={() => loadOrigin(name.id)}
        />
      )}
      {openSayWhy === name.id ? (
        <SayWhy onSend={(text) => feedback.sayWhy(name.id, text, null)} />
      ) : (
        <button className="self-start text-sm underline underline-offset-4 opacity-70" onClick={() => setOpenSayWhy(name.id)}>
          Say why
        </button>
      )}
    </NameCard>
  );

  return (
    <div className="grid gap-6 lg:grid-cols-[7fr_3fr]">
      <DragDropProvider
        sensors={sensors}
        onDragEnd={(event) => {
          if (event.canceled) return;
          const source = event.operation.source?.id;
          const target = event.operation.target?.id;
          if (typeof source !== "string" || typeof target !== "string") return;
          breedPair(source, target.replace(/:drop$/, ""));
        }}
      >
        <div className="flex min-w-0 flex-col gap-8">
          {winner && <CrownBanner name={winner} reason={crownReason ?? winner.story} />}
          <p className="text-muted-foreground">Drag one name onto another to breed them, or use Breed with.</p>
          {message && <p className="rounded border border-foreground bg-card p-4 font-semibold">{message}</p>}
          {(hatching || hatched.length > 0) && (
            <section>
              <h2 className="name-type mb-2 text-3xl">Just hatched</h2>
              {feedback.rules.length > 0 && (
                <p className="mb-4 text-sm text-muted-foreground">Following: {feedback.rules.map((rule) => rule.label).join(", ")}</p>
              )}
              <div className="grid items-start gap-4 sm:grid-cols-2">
                {hatching
                  ? Array.from({ length: HATCH_COUNT }, (_, i) => (
                      <div key={i} className="name-type animate-pulse rounded border border-dashed border-foreground p-5 text-[2rem] text-muted-foreground">
                        Hatching
                      </div>
                    ))
                  : hatched.map(card)}
              </div>
            </section>
          )}
          <section>
            <h2 className="name-type mb-4 text-3xl">{hatched.length ? "Earlier names" : "Your starting names"}</h2>
            <div className="grid items-start gap-4 sm:grid-cols-2">{rest.map(card)}</div>
          </section>
          {killed.length > 0 && (
            <details className="rounded border border-foreground bg-card p-5">
              <summary className="cursor-pointer font-semibold">Killed ({killed.length})</summary>
              <ul className="mt-3 flex flex-col gap-2">
                {killed.map((name) => (
                  <li key={name.id} className="flex items-baseline justify-between gap-4">
                    <span className="name-type text-xl">{name.name}</span>
                    <button className="text-sm font-semibold underline-offset-4 hover:underline" onClick={() => setStatus(name.id, "new")}>
                      Bring back
                    </button>
                  </li>
                ))}
              </ul>
            </details>
          )}
        </div>
      </DragDropProvider>
      <div className="lg:sticky lg:top-6 lg:self-start">
        <TastePanel names={names}>
          <FeedbackPanel
            question={feedback.question}
            rules={feedback.rules}
            onAnswer={async (text) => {
              const reply = await feedback.sayWhy(feedback.question?.nameId ?? null, text, feedback.question?.question ?? null);
              feedback.setQuestion(null);
              return reply;
            }}
            onSkip={() => feedback.setQuestion(null)}
            onRemoveRule={feedback.removeRule}
          />
        </TastePanel>
      </div>
    </div>
  );
}
