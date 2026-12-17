"use client";

import { Check, ChevronDown, Loader2, X } from "lucide-react";
import { Mark } from "../logo";
import { useState } from "react";
import type { Activity } from "./use-activity";

export function ActivityPanel({ items }: { items: Activity[] }) {
  // Opens on its own while work runs, until the person opens or closes it; then their choice sticks.
  const [chosen, setChosen] = useState<boolean | null>(null);
  if (items.length === 0) return null;
  const [latest, ...older] = items;
  const open = chosen ?? !latest.settled;

  return (
    <div data-own-scroll onPointerDown={(e) => e.stopPropagation()} className="absolute left-4 top-4 z-40 w-[320px] max-w-[calc(100%-2rem)] rounded-2xl bg-card/95 shadow-float backdrop-blur">
      <button onClick={() => setChosen(!open)} aria-expanded={open} className="flex w-full items-center gap-2 px-4 py-3 text-sm font-semibold">
        {latest.state === "working" ? <Loader2 className="size-4 animate-spin text-primary" /> : <Mark className="size-4" />}
        <span className="flex-1 truncate text-left">{open ? latest.title : (latest.results[0] ?? latest.title)}</span>
        <ChevronDown className={`size-4 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="max-h-[min(50vh,420px)] overflow-y-auto overscroll-contain px-4 pb-4">
          <Entry item={latest} />
          {older.length > 0 && (
            <div className="mt-4 flex flex-col gap-3 rounded-xl bg-secondary/60 p-3">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Earlier</p>
              {older.map((item) => (
                <div key={item.id} className="text-xs text-muted-foreground">
                  <span className="font-medium text-foreground">{item.title}</span>
                  {item.results[0] && <span>: {item.results[0]}</span>}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function Entry({ item }: { item: Activity }) {
  return (
    <div className="flex flex-col gap-2 text-[13px]">
      {item.steps.map((step, i) => {
        const done = i < item.reached;
        const active = i === item.reached && item.state === "working";
        return (
          <div key={step} className={`flex items-start gap-2 ${done || active ? "text-foreground" : "text-muted-foreground/60"}`}>
            <span className="mt-0.5">
              {done ? <Check className="size-3.5 text-primary" /> : active ? <Loader2 className="size-3.5 animate-spin text-primary" /> : <span className="block size-3.5 rounded-full bg-secondary" />}
            </span>
            <span>{step}</span>
          </div>
        );
      })}
      {item.results.length > 0 && (
        <div className={`mt-1 rounded-xl p-3 ${item.state === "failed" ? "bg-destructive/10" : "bg-accent"}`}>
          {item.results.map((line) => (
            <p key={line} className="flex items-start gap-2 text-[13px]">
              {item.state === "failed" && <X className="mt-0.5 size-3.5 shrink-0 text-destructive" />}
              <span>{line}</span>
            </p>
          ))}
        </div>
      )}
    </div>
  );
}
