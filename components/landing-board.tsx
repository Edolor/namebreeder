"use client";

import { DragDropProvider } from "@dnd-kit/react";
import Link from "next/link";
import { useState } from "react";
import { LANDING_PARENTS, pairKey } from "@/lib/landing/parents";
import { landingOffspring } from "@/lib/landing/pairs";
import type { NameRow, Status } from "@/lib/types";
import { NameCard } from "./name-card";
import { TastePanel } from "./taste-panel";

export const CARRY_KEY = "namebreeder:starred";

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
  const [pairingId, setPairingId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  function breed(a: string, b: string) {
    if (a === b) return;
    const offspring = landingOffspring(a, b);
    if (!offspring) return setMessage("These two were not bred in advance. Try two of the first four, or sign up to breed anything.");
    setMessage(null);
    setNames((current) => {
      const fresh = offspring.filter((child) => !current.some((name) => name.name === child.name));
      return [...fresh.map((child, i) => toRow(child, current.length + i, [a, b])), ...current];
    });
  }

  function setStatus(id: string, status: Status) {
    const next = names.map((name) => (name.id === id ? { ...name, status } : name));
    setNames(next);
    const keep = next.filter((name) => name.status === "starred" && name.pair).map((name) => ({ pair: name.pair, name: name.name }));
    localStorage.setItem(CARRY_KEY, JSON.stringify(keep));
  }

  function pressBreedWith(id: string) {
    if (!pairingId) return setPairingId(id);
    breed(pairingId, id);
    setPairingId(null);
  }

  const alive = names.filter((name) => name.status !== "killed");
  const hasStar = names.some((name) => name.status === "starred");

  return (
    <div className="grid gap-6 lg:grid-cols-[7fr_3fr]">
      <DragDropProvider
        onDragEnd={(event) => {
          const source = event.operation.source?.id;
          const target = event.operation.target?.id;
          if (event.canceled || typeof source !== "string" || typeof target !== "string") return;
          breed(source, target.replace(/:drop$/, ""));
        }}
      >
        <div className="flex min-w-0 flex-col gap-4">
          <p className="text-muted-foreground">Drag Ember onto Harbor. Or press Breed with on one, then on another.</p>
          {message && <p className="rounded border border-foreground bg-card p-4 font-semibold">{message}</p>}
          <div className="grid items-start gap-4 sm:grid-cols-2">
            {alive.map((name) => (
              <NameCard
                key={name.id}
                name={name}
                parents={name.parent_a && name.parent_b ? `${name.parent_a} × ${name.parent_b}` : null}
                pairingWith={pairingId && pairingId !== name.id ? pairingId : null}
                isPairingSource={pairingId === name.id}
                onStatus={(status) => setStatus(name.id, status)}
                onBreedWith={() => pressBreedWith(name.id)}
              />
            ))}
          </div>
          <p className="text-sm text-muted-foreground">These four are bred in advance. Sign up to breed your own.</p>
        </div>
      </DragDropProvider>
      <div className="flex flex-col gap-4 lg:sticky lg:top-6 lg:self-start">
        <TastePanel names={names} />
        {hasStar && (
          <Link href="/auth/sign-up" className="name-type rounded bg-primary px-5 py-4 text-center text-2xl animate-in fade-in duration-200">
            Keep breeding
          </Link>
        )}
      </div>
    </div>
  );
}
