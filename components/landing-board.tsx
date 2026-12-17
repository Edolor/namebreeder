"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { LANDING_PARENTS, pairKey } from "@/lib/landing/parents";
import { landingOffspring } from "@/lib/landing/pairs";
import type { NameRow, Status } from "@/lib/types";
import { ActivityPanel } from "./canvas/activity-panel";
import { CanvasSurface } from "./canvas/canvas-surface";
import { Toolbar } from "./canvas/toolbar";
import { useActivity } from "./canvas/use-activity";
import { useSavedLayout } from "./canvas/use-saved-layout";
import { TastePanel } from "./taste-panel";

export const CARRY_KEY = "namebreeder:starred";

// Long enough to see the batch hatch; the names themselves were bred ahead of time.
const DEMO_HATCH_MS = 900;

type LandingName = NameRow & { pair: string | null };

function toRow(candidate: (typeof LANDING_PARENTS)[number], order: number, parents: [string, string] | null): LandingName {
  return {
    ...candidate, id: candidate.name, project_id: "landing", status: "new", origin: null, decided_at: null,
    created_at: String(order).padStart(4, "0"), parent_a: parents?.[0] ?? null, parent_b: parents?.[1] ?? null,
    pair: parents ? pairKey(...parents) : null,
  };
}

export function LandingBoard() {
  const [names, setNames] = useState(() => LANDING_PARENTS.map((parent, i) => toRow(parent, i, null)));
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [breeding, setBreeding] = useState<{ first: string | null } | null>(null);
  const [pendingPair, setPendingPair] = useState<[string, string] | null>(null);
  const [freshIds, setFreshIds] = useState<Set<string>>(new Set());
  const activity = useActivity();
  const layout = useSavedLayout("landing");

  function breed(a: string, b: string) {
    setBreeding(null);
    if (a === b || pendingPair) return;
    const finish = activity.start(`Breeding ${a} × ${b}`, [`Crossing what ${a} and ${b} mean and how they sound`, "Hatching new names"]);
    const offspring = landingOffspring(a, b);
    if (!offspring) return finish({ ok: false, results: ["This pair was not bred for the demo. Try two of the first four, or sign up to breed anything."] });
    setPendingPair([a, b]);
    setTimeout(() => {
      setPendingPair(null);
      setNames((current) => {
        const fresh = offspring.filter((child) => !current.some((name) => name.name === child.name));
        const rows = fresh.map((child, i) => toRow(child, current.length + i, [a, b]));
        setFreshIds(new Set(rows.map((row) => row.id)));
        return [...rows, ...current];
      });
      finish({ ok: true, results: [`Hatched ${offspring.map((child) => child.name).join(", ")}`, "Bred in advance for this demo. Sign up and it breeds live."] });
    }, DEMO_HATCH_MS);
  }

  function rate(id: string, status: Status) {
    const next = names.map((name) => (name.id === id ? { ...name, status } : name));
    setNames(next);
    const keep = next.filter((name) => name.status === "starred" && name.pair).map((name) => ({ pair: name.pair, name: name.name }));
    localStorage.setItem(CARRY_KEY, JSON.stringify(keep));
  }

  function pick(id: string | null) {
    if (!breeding || !id) return setSelectedId(id);
    if (!breeding.first) return setBreeding({ first: id });
    breed(breeding.first, id);
  }

  const kept = names.filter((name) => name.status === "starred" && name.pair);
  const hint = breeding ? (breeding.first ? `Now pick a name to cross with ${breeding.first}` : "Pick the first name to breed") : null;

  return (
    <div className="flex h-[620px] overflow-hidden rounded-3xl bg-card shadow-float">
      <div className="relative min-w-0 flex-1">
        <CanvasSurface
          names={names}
          wheelPans={false}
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
              {activity.items.length === 0 ? (
                <p className="pointer-events-none absolute left-4 top-4 z-40 rounded-full bg-foreground px-4 py-2 text-sm font-medium text-background shadow-float">
                  Try it: drag Ember onto Harbor
                </p>
              ) : (
                <ActivityPanel items={activity.items} />
              )}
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
      <aside className="hidden w-[300px] flex-col gap-6 overflow-y-auto p-5 shadow-[-1px_0_0_hsl(var(--border))] md:flex">
        <TastePanel names={names} />
        {kept.length > 0 && (
          <Link href="/auth/sign-up" className="flex items-center justify-between rounded-xl bg-primary px-4 py-3 text-sm font-medium text-primary-foreground animate-hatch">
            Keep breeding {kept.map((name) => name.name).join(" and ")}
            <ArrowRight className="size-4" />
          </Link>
        )}
      </aside>
    </div>
  );
}
