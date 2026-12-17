"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { LANDING_PARENTS, pairKey } from "@/lib/landing/parents";
import { landingOffspring } from "@/lib/landing/pairs";
import { canMix, landingPartners, nextPair, tryInstead } from "@/lib/landing/partners";
import type { NameRow, Status } from "@/lib/types";
import { ActivityPanel } from "./canvas/activity-panel";
import { CanvasSurface } from "./canvas/canvas-surface";
import { Toolbar } from "./canvas/toolbar";
import { useActivity } from "./canvas/use-activity";
import { useSavedLayout } from "./canvas/use-saved-layout";
import { TryFullScreenButton } from "./landing/try-full-screen-button";
import { TrySignupNudge } from "./landing/try-signup-nudge";
import { TastePanel } from "./taste-panel";

export const CARRY_KEY = "namebreeder:starred";

// Long enough to see the batch hatch.
const DEMO_HATCH_MS = 900;
const NUDGE_AFTER_MIXES = 5;

type LandingName = NameRow & { pair: string | null };

// The canvas groups a round by the first 19 characters of created_at, like a timestamp to the second.
function toRow(candidate: (typeof LANDING_PARENTS)[number], batch: number, index: number, parents: [string, string] | null): LandingName {
  return {
    ...candidate, id: candidate.name, project_id: "landing", status: "new", origin: null, decided_at: null,
    created_at: `${String(batch).padStart(19, "0")}.${String(index).padStart(3, "0")}`, parent_a: parents?.[0] ?? null, parent_b: parents?.[1] ?? null,
    pair: parents ? pairKey(...parents) : null,
  };
}

export function LandingBoard() {
  const [names, setNames] = useState(() => LANDING_PARENTS.map((parent, i) => toRow(parent, 0, i, null)));
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [breeding, setBreeding] = useState<{ first: string | null } | null>(null);
  const [pendingPair, setPendingPair] = useState<[string, string] | null>(null);
  const [freshIds, setFreshIds] = useState<Set<string>>(new Set());
  const [tried, setTried] = useState<string[]>([]);
  const [fullScreen, setFullScreen] = useState(false);
  const [nudging, setNudging] = useState(false);
  const mixes = useRef(0);
  const activity = useActivity();
  const layout = useSavedLayout("landing");

  useEffect(() => {
    if (!fullScreen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setFullScreen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [fullScreen]);

  function breed(a: string, b: string) {
    setBreeding(null);
    if (a === b || pendingPair) return;
    const offspring = landingOffspring(a, b);
    if (!offspring) return activity.start(`${a} × ${b}`, [])({ ok: true, results: [tryInstead(a, b, tried)] });
    if (offspring.every((child) => names.some((name) => name.name === child.name))) {
      return activity.start(`${a} × ${b}`, [])({ ok: true, results: [`You already hatched these. ${nextPair(a, b, tried)}`] });
    }
    const finish = activity.start(`Breeding ${a} × ${b}`, [`Crossing what ${a} and ${b} mean and how they sound`, "Hatching new names"]);
    setPendingPair([a, b]);
    setTimeout(() => {
      setPendingPair(null);
      setNames((current) => {
        const fresh = offspring.filter((child) => !current.some((name) => name.name === child.name));
        const rows = fresh.map((child, i) => toRow(child, current.length, i, [a, b]));
        setFreshIds(new Set(rows.map((row) => row.id)));
        return [...rows, ...current];
      });
      setTried((current) => [...current, pairKey(a, b)]);
      finish({ ok: true, results: [`Hatched ${offspring.map((child) => child.name).join(", ")}`, "Sign up to breed any two names live."] });
      mixes.current += 1;
      if (mixes.current === NUDGE_AFTER_MIXES) setNudging(true);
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
  const hint = breeding ? (breeding.first ? pickHint(breeding.first, tried) : "Pick the first name to breed") : null;

  return (
    <div
      className={
        fullScreen
          ? "fixed inset-0 z-50 flex overflow-hidden bg-background"
          : "flex h-[620px] overflow-hidden rounded-3xl bg-card shadow-float"
      }
    >
      <div className="relative min-w-0 flex-1">
        <CanvasSurface
          names={names}
          wheelPans={fullScreen}
          canDrop={canMix}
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
              <TryFullScreenButton fullScreen={fullScreen} onToggle={() => setFullScreen(!fullScreen)} />
              {nudging && <TrySignupNudge onDismiss={() => setNudging(false)} />}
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

function pickHint(first: string, tried: string[]): string {
  const [one, two] = landingPartners(first, tried);
  if (!one) return `Pick a name to mix with ${first}`;
  return `Now pick ${two ? `${one} or ${two}` : one} to mix with ${first}`;
}

