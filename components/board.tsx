"use client";

import { useEffect, useState } from "react";
import type { NameRow, Rule } from "@/lib/types";
import { ActivityPanel } from "./canvas/activity-panel";
import { CanvasSurface } from "./canvas/canvas-surface";
import { Guide } from "./canvas/guide";
import { Inspector } from "./canvas/inspector";
import { Toolbar } from "./canvas/toolbar";
import { useActivity } from "./canvas/use-activity";
import { useSavedLayout } from "./canvas/use-saved-layout";
import { useFeedback } from "./use-feedback";
import { useNames } from "./use-names";

type Props = { projectId: string; initialNames: NameRow[]; initialRules: Rule[] };

export function Board({ projectId, initialNames, initialRules }: Props) {
  const { names, pendingPair, setStatus, breedPair, originState, crown, crownReason, loadOrigin } = useNames(projectId, initialNames);
  const feedback = useFeedback(projectId, initialRules);
  const activity = useActivity();
  const layout = useSavedLayout(projectId);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [breeding, setBreeding] = useState<{ first: string | null } | null>(null);
  const [freshIds, setFreshIds] = useState<Set<string>>(new Set());
  const [guideOpen, setGuideOpen] = useState(!names.some((name) => name.parent_a));

  const byId = new Map(names.map((name) => [name.id, name]));
  const selected = selectedId ? (byId.get(selectedId) ?? null) : null;
  const nameOf = (id: string | null) => (id ? (byId.get(id)?.name ?? "?") : "?");

  async function breed(a: string, b: string) {
    setBreeding(null);
    setGuideOpen(false);
    const rules = feedback.rules.length;
    const finish = activity.start(`Breeding ${nameOf(a)} × ${nameOf(b)}`, [
      `Reading what ${nameOf(a)} and ${nameOf(b)} mean and how they sound`,
      `Weighing your taste${rules ? ` and ${rules} rule${rules === 1 ? "" : "s"}` : ""}`,
      "Crossing meaning and sound into new names",
      "Checking each against your rules and earlier names",
    ]);
    const outcome = await breedPair(a, b);
    if (!outcome) return finish({ ok: false, results: ["Already breeding. Wait for this batch."] });
    if (!outcome.ok) return finish({ ok: false, results: [outcome.message] });
    setFreshIds(new Set(outcome.names.map((name) => name.id)));
    finish({
      ok: true,
      results: [
        `Hatched ${outcome.names.map((name) => name.name).join(", ")}`,
        ...outcome.rejected.map((reject) => `Dropped ${reject.name}: ${reject.reason}`),
      ],
    });
  }

  async function rate(id: string, status: NameRow["status"]) {
    const result = await setStatus(id, status);
    if (result && status === "starred" && !result.name.origin) lookUp(id);
    if (!result?.conflict) return;
    const finish = activity.start("That choice breaks your pattern", ["Comparing it with what you kept and passed", "Writing one question to ask you"]);
    const question = await feedback.ask(id, result.conflict);
    finish({ ok: !!question, results: [question ? `Asked: ${question}` : "No question this time."] });
    if (question) setSelectedId(null);
  }

  async function lookUp(id: string) {
    const finish = activity.start(`Looking up ${nameOf(id)}`, [`Searching English Wiktionary for ${nameOf(id)}`, "Looking for a matching picture", "Summarising and checking it against the source"]);
    const result = await loadOrigin(id);
    finish({ ok: result.ok, results: [result.ok ? (result.data.origin?.found ? "Found its history." : "No recorded history. This one starts with you.") : result.message] });
  }

  async function sayWhy(nameId: string | null, text: string, asked: string | null) {
    const finish = activity.start("Learning from what you said", ["Reading your words", "Turning clear wishes into rules"]);
    const reply = await feedback.sayWhy(nameId, text, asked);
    finish({ ok: true, results: [reply] });
    return reply;
  }

  async function crownName(id: string) {
    const finish = activity.start(`Crowning ${nameOf(id)}`, ["Looking back at everything you kept and passed", `Writing why ${nameOf(id)} wins`]);
    const reason = await crown(id);
    finish({ ok: !!reason, results: [reason ?? "Could not crown it. Try again."] });
    if (reason) setSelectedId(null);
  }

  function pick(id: string | null) {
    if (!breeding || !id) return setSelectedId(id);
    if (!breeding.first) return setBreeding({ first: id });
    if (breeding.first !== id) breed(breeding.first, id);
  }

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement || event.metaKey || event.ctrlKey) return;
      const key = event.key.toLowerCase();
      if (key === "escape") {
        setBreeding(null);
        setSelectedId(null);
      } else if (key === "b") setBreeding({ first: selectedId });
      else if (key === "v") setBreeding(null);
      else if (key === "k" && selectedId) rate(selectedId, "starred");
      else if (key === "x" && selectedId) rate(selectedId, "killed");
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const hint = pendingPair
    ? null
    : breeding
      ? breeding.first
        ? `Now pick a name to cross with ${nameOf(breeding.first)}`
        : "Pick the first name to breed"
      : null;

  return (
    <div className="flex min-h-0 flex-1">
      <div className="relative min-w-0 flex-1">
        <CanvasSurface
          names={names}
          moved={layout.moved}
          selectedId={breeding?.first ?? selectedId}
          pendingPair={pendingPair}
          freshIds={freshIds}
          onSelect={pick}
          onMove={layout.move}
          onBreed={breed}
          onRate={rate}
          onBreedWith={(id) => setBreeding({ first: id })}
          overlay={(controls) => (
            <>
              <ActivityPanel items={activity.items} />
              {guideOpen && <Guide onClose={() => setGuideOpen(false)} />}
              <Toolbar
                controls={controls}
                breeding={!!breeding}
                hint={hint}
                canRate={!!selectedId}
                onSelectMode={() => setBreeding(null)}
                onBreedMode={() => setBreeding(breeding ? null : { first: selectedId })}
                onKeep={() => selectedId && rate(selectedId, "starred")}
                onPass={() => selectedId && rate(selectedId, "killed")}
              />
            </>
          )}
        />
      </div>
      <div className={`${selected ? "fixed inset-x-0 bottom-0 z-50 max-h-[65vh] rounded-t-2xl shadow-float" : "hidden"} md:static md:block md:max-h-none md:rounded-none md:shadow-none`}>
        <Inspector
          names={names}
          selected={selected}
          parents={selected?.parent_a && selected.parent_b ? `${nameOf(selected.parent_a)} × ${nameOf(selected.parent_b)}` : null}
          origin={(selected && originState[selected.id]) || { loading: false, message: null }}
          winner={names.find((name) => name.status === "crowned") ?? null}
          crownReason={crownReason}
          question={feedback.question}
          rules={feedback.rules}
          onClose={() => setSelectedId(null)}
          onRate={(status) => selected && rate(selected.id, status)}
          onCrown={() => selected && crownName(selected.id)}
          onBreedWith={() => selected && setBreeding({ first: selected.id })}
          onLoadOrigin={() => selected && lookUp(selected.id)}
          onSayWhy={(text) => sayWhy(selected?.id ?? null, text, null)}
          onAnswer={async (text) => {
            const reply = await sayWhy(feedback.question?.nameId ?? null, text, feedback.question?.question ?? null);
            feedback.setQuestion(null);
            return reply;
          }}
          onSkip={() => feedback.setQuestion(null)}
          onRemoveRule={feedback.removeRule}
        />
      </div>
    </div>
  );
}
