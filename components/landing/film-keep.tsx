"use client";

import { ThumbsDown, ThumbsUp, X } from "lucide-react";
import { MixIcon } from "@/components/canvas/mix-icon";
import { FilmCursor, onStage, useFilm, type Camera, type Cue, type Film } from "./film-engine";
import type { FilmProps } from "./film-describe";
import { CHILD_SLOTS, PARENTS, PARENT_SLOTS, ROUND_ONE } from "./film-data";
import { CAM_AFTER, OVER_ASHORE } from "./film-mix";
import { FilmCanvas, FilmCard, FilmFamily, FilmFrame, FilmToolbar } from "./film-parts";

type State = { hoverKeep: boolean; kept: boolean; panel: boolean; origin: boolean; hoverFree: boolean };

const PANEL_W = 380;
/** With the panel open the board shrinks into the space left of it. */
const CAM_PANEL: Camera = { s: 0.72, ox: 42, oy: 128 };

const ASHORE = ROUND_ONE[0];
const KEEP_BUTTON = onStage(CAM_AFTER, { x: CHILD_SLOTS[0].x + 32, y: CHILD_SLOTS[0].y + 150 });
// The "Looks free" tag on the recommended row of the panel's domain list.
const FREE_TAG = { x: 1124, y: 466 };

const DOMAINS = [
  { domain: "ashore.com", free: false },
  { domain: "ashore.app", free: true },
  { domain: "ashore.dev", free: false },
];

const cues: Cue<State>[] = [
  { at: 950, set: (s) => ({ ...s, hoverKeep: true }) },
  { at: 1330, set: (s) => ({ ...s, kept: true }) },
  { at: 1950, set: (s) => ({ ...s, panel: true, hoverKeep: false }) },
  { at: 2950, set: (s) => ({ ...s, origin: true }) },
  { at: 4300, set: (s) => ({ ...s, hoverFree: true }) },
];

export const KEEP_FILM: Film<State> = {
  duration: 8800,
  initial: { hoverKeep: false, kept: false, panel: false, origin: false, hoverFree: false },
  from: OVER_ASHORE,
  moves: [
    { at: 300, to: KEEP_BUTTON, dur: 850, arc: 0.1 },
    // Once the panel is open, read down it to the domain that is free.
    { at: 3250, to: FREE_TAG, dur: 1150, arc: -0.08 },
  ],
  presses: [{ at: 1300, kind: "click" }],
  cues,
};

/** Film 3: keep Ashore and read where it comes from, why it fits, and which domain is free. */
export function FilmKeep({ playing, onDone, boost }: FilmProps) {
  const { state, reduced, cursorRef, pressRef, ringRef } = useFilm(KEEP_FILM, playing, onDone);
  const cam = state.panel ? CAM_PANEL : CAM_AFTER;

  return (
    <div className="absolute inset-0 overflow-hidden">
      <FilmCanvas cam={cam}>
        <FilmFrame label="Starting names" cards={PARENT_SLOTS} />
        <FilmFrame label="Round 1 · Ember × Harbor" cards={CHILD_SLOTS} />
        <FilmFamily parents={[PARENT_SLOTS[1], PARENT_SLOTS[2]]} offspring={CHILD_SLOTS} cards={[...PARENT_SLOTS, ...CHILD_SLOTS]} highlighted={false} />
        {PARENTS.map((name, i) => (
          <FilmCard key={name.name} name={name} at={PARENT_SLOTS[i]} />
        ))}
        {ROUND_ONE.map((name, i) => (
          <FilmCard key={name.name} name={name} at={CHILD_SLOTS[i]} kept={i === 0 && state.kept} selected={i === 0 && state.panel} hoverKeep={i === 0 && state.hoverKeep} />
        ))}
      </FilmCanvas>
      <FilmToolbar zoom={cam.s} center={state.panel ? (1200 - PANEL_W) / 2 : 600} canRate={state.panel} />

      <aside
        className="absolute bottom-0 right-0 top-0 bg-card shadow-[-1px_0_0_hsl(var(--border))]"
        style={{ width: PANEL_W, transform: state.panel ? "none" : "translateX(100%)", transition: "transform 600ms cubic-bezier(0.22, 1, 0.36, 1)" }}
      >
        <div className="flex flex-col gap-5 p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-medium text-muted-foreground">Bred from Ember × Harbor</p>
              <h2 className="name-type mt-1 text-4xl">{ASHORE.name}</h2>
            </div>
            <span className="grid size-8 shrink-0 place-items-center rounded-lg text-muted-foreground">
              <X className="size-4" />
            </span>
          </div>
          <div className="flex gap-2">
            <span className={`${action} ${state.kept ? "bg-primary text-primary-foreground" : "bg-secondary"}`}>
              <ThumbsUp className="size-4" /> {state.kept ? "Kept" : "Keep it"}
            </span>
            <span className={`${action} bg-secondary`}>
              <ThumbsDown className="size-4" /> Not for me
            </span>
          </div>
          <span className={`${action} bg-secondary`}>
            <MixIcon /> Mix with another
          </span>
          <section className="text-[14px] leading-relaxed">
            <h4 className={heading}>Where it&apos;s from</h4>
            {state.origin ? (
              <p className="mt-1 animate-in fade-in duration-300">From a- (on) and shore. In English since the late 1500s: on land, or toward it from the water.</p>
            ) : (
              <p className="mt-1 text-muted-foreground">Looking it up on Wiktionary.</p>
            )}
          </section>
          <section className="text-[14px] leading-relaxed">
            <h4 className={heading}>Why it fits</h4>
            <p className="mt-1">{ASHORE.story}</p>
          </section>
          <section className="flex flex-col gap-2">
            <h4 className={heading}>Domains</h4>
            <ul className="flex flex-col gap-1.5">
              {DOMAINS.map((row) => (
                <li
                  key={row.domain}
                  className={`flex items-center justify-between gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${row.free && state.hoverFree ? "bg-input" : "bg-secondary"}`}
                >
                  <span className={`truncate font-medium ${row.free ? "" : "text-muted-foreground line-through"}`}>
                    {row.domain}
                    {row.free && <span className="ml-2 rounded bg-accent px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-accent-foreground">Recommended</span>}
                  </span>
                  {row.free ? (
                    <span className="shrink-0 rounded-md bg-accent-foreground px-2 py-0.5 text-xs font-medium text-card">Looks free</span>
                  ) : (
                    <span className="shrink-0 text-xs text-muted-foreground">Taken</span>
                  )}
                </li>
              ))}
            </ul>
          </section>
        </div>
      </aside>

      <FilmCursor cursorRef={cursorRef} pressRef={pressRef} ringRef={ringRef} boost={boost} hidden={reduced} />
    </div>
  );
}

const action = "flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition-colors";
const heading = "text-xs font-semibold uppercase tracking-wide text-muted-foreground";
