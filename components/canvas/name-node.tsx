"use client";

import { Crown, Globe, Star, ThumbsDown, ThumbsUp } from "lucide-react";
import { MixIcon } from "./mix-icon";
import { NODE_HEIGHT, NODE_WIDTH, type Point } from "@/lib/canvas/layout";
import type { NameRow } from "@/lib/types";
import type { BestDomain } from "@/lib/domains/domains";

const SLOT_LABELS: Record<NameRow["slot"], { label: string; explain: string }> = {
  seed: { label: "Starting name", explain: "One of the names this project started with." },
  meaning: { label: "Close in meaning", explain: "Built from what both parents mean." },
  sound: { label: "Close in sound", explain: "Built from how both parents sound." },
  wildcard: { label: "A bold leap", explain: "A freer take on both parents, to widen your options." },
  outlier: { label: "Tests your taste", explain: "Deliberately unlike what you usually keep, to check your taste is right." },
};

type Props = {
  name: NameRow;
  at: Point;
  selected: boolean;
  dropTarget: boolean;
  dragging: boolean;
  /** Faded while another card is dragged and cannot be dropped here. */
  dimmed?: boolean;
  fresh: boolean;
  /** Delay before a fresh card hatches, so a batch grows out one card at a time. */
  hatchDelay?: number;
  domain: BestDomain | undefined;
  showDomain: boolean;
  onPointerDown: (event: React.PointerEvent) => void;
  onHover?: (over: boolean) => void;
  onRate: (status: NameRow["status"]) => void;
  onBreedWith: () => void;
};

const iconButton =
  "grid size-8 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground";

export function NameNode({ name, at, selected, dropTarget, dragging, dimmed = false, fresh, hatchDelay = 0, domain, showDomain, onPointerDown, onHover, onRate, onBreedWith }: Props) {
  const kept = name.status === "starred" || name.status === "crowned";
  const killed = name.status === "killed";
  const ring = dropTarget ? "ring-4 ring-primary" : selected ? "ring-2 ring-primary" : kept ? "ring-2 ring-primary/40" : "";

  return (
    <div
      data-node={name.id}
      onPointerDown={onPointerDown}
      onPointerEnter={() => onHover?.(true)}
      onPointerLeave={() => onHover?.(false)}
      style={{ transform: `translate(${at.x}px, ${at.y}px)`, width: NODE_WIDTH, height: NODE_HEIGHT }}
      className={`group absolute left-0 top-0 touch-none select-none ${dragging ? "z-30" : "z-10"} ${
        dragging ? "" : "glide"
      } ${dimmed ? "opacity-35" : ""}`}
    >
      <div
        className={`flex h-full flex-col rounded-xl bg-card p-4 ${ring} ${fresh ? "animate-hatch" : ""} ${
          dragging ? "scale-[1.03] cursor-grabbing shadow-lift" : "cursor-grab shadow-card hover:shadow-lift"
        } ${dropTarget ? "scale-105" : ""} ${killed ? "opacity-45 grayscale" : ""} transition-[box-shadow,transform,opacity] duration-200`}
        style={fresh ? { animationDelay: `${hatchDelay}ms` } : undefined}
      >
        <div className="flex items-center justify-between text-[11px] font-medium text-muted-foreground">
          <span title={SLOT_LABELS[name.slot].explain} className="cursor-help">{dropTarget ? "Drop to mix" : SLOT_LABELS[name.slot].label}</span>
          {name.status === "crowned" ? (
            <Crown className="size-4 text-primary" aria-label="Final name" />
          ) : kept ? (
            <Star className="size-4 fill-primary text-primary" aria-label="Kept" />
          ) : null}
        </div>
        <p className={`name-type mt-1 truncate pb-1 text-[26px] ${killed ? "line-through" : ""}`}>{name.name}</p>
        <p className="line-clamp-2 text-[12.5px] leading-snug text-muted-foreground">{name.story}</p>
        {showDomain && (
          <div className="mt-2 flex min-w-0">
            <DomainChip domain={domain} />
          </div>
        )}
        <div className="mt-auto flex items-center gap-0.5 opacity-70 transition-opacity group-hover:opacity-100" onPointerDown={(e) => e.stopPropagation()}>
          <button className={`${iconButton} ${kept ? "text-primary" : ""}`} onClick={() => onRate(kept ? "new" : "starred")} title="Keep it (K)" aria-label={`Keep ${name.name}`}>
            <ThumbsUp className="size-4" />
          </button>
          <button className={`${iconButton} ${killed ? "text-destructive" : ""}`} onClick={() => onRate(killed ? "new" : "killed")} title="Not for me (X)" aria-label={`Not for me: ${name.name}`}>
            <ThumbsDown className="size-4" />
          </button>
          <button className={`${iconButton} ml-auto`} onClick={onBreedWith} title="Mix with another name (B)" aria-label={`Mix ${name.name} with another name`}>
            <MixIcon />
          </button>
        </div>
      </div>
    </div>
  );
}

export function GhostNode({ at }: { at: Point }) {
  return (
    <div
      style={{ transform: `translate(${at.x}px, ${at.y}px)`, width: NODE_WIDTH, height: NODE_HEIGHT }}
      className="absolute left-0 top-0 grid place-items-center rounded-xl border-2 border-dashed border-primary/40 bg-accent/60"
    >
      <span className="flex items-center gap-2 text-sm font-medium text-accent-foreground">
        <span className="size-2 animate-ping rounded-full bg-primary" />
        Hatching
      </span>
    </div>
  );
}

function DomainChip({ domain }: { domain: BestDomain | undefined }) {
  if (!domain) return <span className="text-[11px] text-muted-foreground/70">Checking domains…</span>;
  const tried = domain.checked.map((result) => `${result.domain}: ${result.state === "free" ? "looks free" : result.state === "taken" ? "taken" : "couldn't tell"}`).join("\n");
  const count = `${domain.checked.length} checked`;
  if (!domain.best) return <span title={tried} className="text-[11px] text-muted-foreground/70">No free domain · {count}</span>;
  return (
    <span title={tried} className="flex min-w-0 items-center gap-1.5 text-[11px]">
      <span className="flex min-w-0 items-center gap-1 rounded-md bg-accent px-1.5 py-0.5 font-medium text-accent-foreground">
        <Globe className="size-3 shrink-0" />
        <span className="truncate">{domain.best}</span>
      </span>
      <span className="shrink-0 text-muted-foreground/70">best of {domain.checked.length}</span>
    </span>
  );
}
