"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronsLeft, ChevronsRight, PanelRight } from "lucide-react";
import type { NameRow, Rule } from "@/lib/types";
import { ActivityPanel } from "./canvas/activity-panel";
import { CanvasSurface } from "./canvas/canvas-surface";
import { Inspector } from "./canvas/inspector";
import { Toolbar } from "./canvas/toolbar";
import { useActivity } from "./canvas/use-activity";
import { useSavedLayout } from "./canvas/use-saved-layout";
import { useFeedback } from "./use-feedback";
import { send, useNames } from "./use-names";
import type { BestDomain, DomainResult } from "@/lib/domains/domains";

const DOMAIN_BATCH = 12;

type PanelSize = "normal" | "wide" | "closed";
const PANEL_WIDTH: Record<PanelSize, string> = { normal: "md:w-[360px]", wide: "md:w-[480px]", closed: "md:hidden" };

type Props = { projectId: string; initialNames: NameRow[]; initialRules: Rule[] };

export function Board({ projectId, initialNames, initialRules }: Props) {
  const { names, pendingPair, setStatus, breedPair, originState, crown, crownReason, loadOrigin } = useNames(projectId, initialNames);
  const feedback = useFeedback(projectId, initialRules);
  const activity = useActivity();
  const layout = useSavedLayout(projectId);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [breeding, setBreeding] = useState<{ first: string | null } | null>(null);
  const [freshIds, setFreshIds] = useState<Set<string>>(new Set());
  const [panel, setPanel] = useState<PanelSize>("normal");
  const [best, setBest] = useState<Record<string, BestDomain>>({});
  const asked = useRef(new Set<string>());
  const [domains, setDomains] = useState<Record<string, { results: DomainResult[] | null; loading: boolean }>>({});

  const byId = new Map(names.map((name) => [name.id, name]));
  const selected = selectedId ? (byId.get(selectedId) ?? null) : null;
  const nameOf = (id: string | null) => (id ? (byId.get(id)?.name ?? "?") : "?");

  async function breed(a: string, b: string) {
    setBreeding(null);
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
    const finish = activity.start(`Choosing ${nameOf(id)} as your final name`, ["Looking back at everything you kept and passed", `Writing why ${nameOf(id)} wins`]);
    const reason = await crown(id);
    finish({ ok: !!reason, results: [reason ?? "Could not crown it. Try again."] });
    if (reason) setSelectedId(null);
  }

  async function checkDomains(id: string) {
    setDomains((current) => ({ ...current, [id]: { results: null, loading: true } }));
    const finish = activity.start(`Checking domains for ${nameOf(id)}`, ["Turning the name into clean domains", "Asking the .com, .net, .app and .dev registries"]);
    const result = await send<{ results: DomainResult[] }>("/api/domains", "POST", { nameId: id });
    const results = result.ok ? result.data.results : null;
    setDomains((current) => ({ ...current, [id]: { results, loading: false } }));
    const free = results?.filter((entry) => entry.state === "free").map((entry) => entry.domain) ?? [];
    finish({ ok: result.ok, results: [result.ok ? (free.length ? `Looks free: ${free.join(", ")}` : "All checked domains are taken.") : result.message] });
  }

  function pick(id: string | null) {
    if (!breeding || !id) return setSelectedId(id);
    if (!breeding.first) return setBreeding({ first: id });
    if (breeding.first !== id) breed(breeding.first, id);
  }

  // Each name's best domain is checked once, in batches the route accepts.
  useEffect(() => {
    const fresh = names.filter((name) => !asked.current.has(name.id)).map((name) => name.id);
    for (let i = 0; i < fresh.length; i += DOMAIN_BATCH) {
      const batch = fresh.slice(i, i + DOMAIN_BATCH);
      batch.forEach((id) => asked.current.add(id));
      send<{ best: Record<string, BestDomain> }>("/api/domains/best", "POST", { nameIds: batch }).then((result) => {
        if (result.ok) setBest((current) => ({ ...current, ...result.data.best }));
      });
    }
  }, [names]);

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
        ? `Now click a name to mix with ${nameOf(breeding.first)}`
        : "Click the first name to mix"
      : null;

  return (
    <div className="relative flex min-h-0 flex-1">
      <div className="relative min-w-0 flex-1">
        <CanvasSurface
          names={names}
          domains={best}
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
              <Toolbar
                controls={controls}
                breeding={!!breeding}
                hint={hint}
                canRate={!!selectedId}
                onSelectMode={() => setBreeding(null)}
                onBreedMode={() => setBreeding(breeding ? null : { first: selectedId })}
                onKeep={() => selectedId && rate(selectedId, "starred")}
                onPass={() => selectedId && rate(selectedId, "killed")}
                onTidy={Object.keys(layout.moved).length ? layout.reset : undefined}
              />
            </>
          )}
        />
      </div>
      {panel === "closed" && (
        <button onClick={() => setPanel("normal")} className="absolute right-4 top-4 z-30 hidden items-center gap-2 rounded-lg bg-card px-3 py-2 text-sm font-medium shadow-float hover:bg-secondary md:flex">
          <PanelRight className="size-4" />
          Show panel
        </button>
      )}
      <div className={`${selected ? "fixed inset-x-0 bottom-0 z-50 max-h-[65vh] rounded-t-2xl shadow-float" : "hidden"} shrink-0 md:relative md:block md:max-h-none md:rounded-none md:shadow-none ${PANEL_WIDTH[panel]}`}>
        <div className="absolute -left-11 top-3 z-30 hidden flex-col gap-1 md:flex">
          <button onClick={() => setPanel(panel === "wide" ? "normal" : "wide")} aria-label={panel === "wide" ? "Make the panel narrower" : "Make the panel wider"} title={panel === "wide" ? "Narrower" : "Wider"} className="grid size-8 place-items-center rounded-lg bg-card text-muted-foreground shadow-card hover:text-foreground">
            {panel === "wide" ? <ChevronsRight className="size-4" /> : <ChevronsLeft className="size-4" />}
          </button>
          <button onClick={() => setPanel("closed")} aria-label="Hide the panel" title="Hide panel" className="grid size-8 place-items-center rounded-lg bg-card text-muted-foreground shadow-card hover:text-foreground">
            <PanelRight className="size-4" />
          </button>
        </div>
        <Inspector
          names={names}
          showGuide={!names.some((name) => name.parent_a)}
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
          domains={(selected && domains[selected.id]) || { results: null, loading: false }}
          quickDomains={selected ? best[selected.id] : undefined}
          onCheckDomains={() => selected && checkDomains(selected.id)}
        />
      </div>
    </div>
  );
}
