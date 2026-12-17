"use client";

import { ArrowUp, Check, Loader2 } from "lucide-react";
import { Mark } from "@/components/logo";
import { FilmCursor, onStage, useFilm, type Camera, type Cue, type Film, type Move, type Press } from "./film-engine";
import { STARTERS, slot } from "./film-data";
import { FilmCanvas, FilmCard, FilmFrame, FilmToolbar } from "./film-parts";

export type FilmProps = { playing: boolean; onDone: () => void; boost: number };

const BRIEF = "A small studio making calm software";
const STEPS = ["Reading what you're naming", "Choosing starting names"];

type State = { focused: boolean; typed: number; sendHover: boolean; sent: boolean; step: number; canvas: boolean };

// The chat column, placed by hand so the pointer knows where everything is.
const COLUMN = { x: 300, w: 600 };
const COMPOSER = { y: 284, h: 124 };
const INPUT = { x: COLUMN.x + 420, y: COMPOSER.y + 36 };
const SEND = { x: COLUMN.x + COLUMN.w - 30, y: COMPOSER.y + COMPOSER.h - 30 };

const CAM: Camera = { s: 0.86, ox: 160, oy: 132 };
const CARDS = STARTERS.map((_, i) => slot(i % 4, Math.floor(i / 4)));

const TYPE_FROM = 1550;
const TYPE_EVERY = 46;
const typed = TYPE_FROM + BRIEF.length * TYPE_EVERY;

const moves: Move[] = [
  { at: 250, to: INPUT, dur: 950 },
  { at: typed + 120, to: SEND, dur: 760, arc: -0.12 },
  // Once the board is up, drift over Ember: the name the next film picks up.
  { at: 6700, to: onStage(CAM, { x: CARDS[1].x + 70, y: CARDS[1].y + 52 }), dur: 1000 },
];

const presses: Press[] = [
  { at: 1330, kind: "click" },
  { at: typed + 1020, kind: "click" },
];

const cues: Cue<State>[] = [
  { at: 1370, set: (s) => ({ ...s, focused: true }) },
  ...Array.from(BRIEF, (_, i): Cue<State> => ({ at: TYPE_FROM + (i + 1) * TYPE_EVERY, set: (s) => ({ ...s, typed: i + 1 }) })),
  { at: typed + 700, set: (s) => ({ ...s, sendHover: true }) },
  { at: typed + 1110, set: (s) => ({ ...s, sent: true, step: 0, sendHover: false }) },
  { at: typed + 1800, set: (s) => ({ ...s, step: 1 }) },
  { at: typed + 2450, set: (s) => ({ ...s, step: 2 }) },
  { at: typed + 2700, set: (s) => ({ ...s, canvas: true }) },
];

export const DESCRIBE_FILM: Film<State> = {
  duration: 8800,
  initial: { focused: false, typed: 0, sendHover: false, sent: false, step: 0, canvas: false },
  from: { x: 1010, y: 560 },
  moves,
  presses,
  cues,
};

/** Film 1: type one line, send it, and watch eight starting names land on a fresh canvas. */
export function FilmDescribe({ playing, onDone, boost }: FilmProps) {
  const { state, reduced, cursorRef, pressRef, ringRef } = useFilm(DESCRIBE_FILM, playing, onDone);
  const text = BRIEF.slice(0, state.typed);

  return (
    <div className="absolute inset-0 overflow-hidden bg-background">
      <div className={`absolute inset-0 transition-[opacity,transform] duration-500 ${state.canvas ? "-translate-y-3 opacity-0" : "opacity-100"}`}>
        <AgentLine top={150}>
          <p className="name-type text-2xl">What are we naming today?</p>
          <p className="mt-1 text-muted-foreground">Tell me in a line. I&apos;ll start you off with eight names on a canvas, then we breed from the ones you like.</p>
        </AgentLine>

        {state.sent ? (
          <>
            <p className="absolute max-w-[85%] rounded-2xl rounded-br-md bg-primary px-4 py-3 text-primary-foreground animate-hatch" style={{ right: 1200 - COLUMN.x - COLUMN.w, top: 278 }}>
              {BRIEF}
            </p>
            <AgentLine top={350}>
              <ul className="flex flex-col gap-2 text-[14px]">
                {STEPS.map((label, i) => (
                  <li key={label} className={`flex items-center gap-2 ${i <= state.step ? "text-foreground" : "text-muted-foreground/50"}`}>
                    {i < state.step ? <Check className="size-4 text-primary" /> : i === state.step ? <Loader2 className="size-4 animate-spin text-primary" /> : <span className="size-4" />}
                    {label}
                  </li>
                ))}
              </ul>
            </AgentLine>
          </>
        ) : (
          <>
            <div
              className={`absolute flex flex-col rounded-3xl bg-card p-3 shadow-float transition-shadow ${state.focused ? "ring-2 ring-primary" : ""}`}
              style={{ left: COLUMN.x, top: COMPOSER.y, width: COLUMN.w, height: COMPOSER.h }}
            >
              <p className="h-16 px-2 py-1 text-lg">
                {text ? text : !state.focused && <span className="text-muted-foreground">A quiet tea shop by the sea…</span>}
                {state.focused && <span className={`ml-px inline-block h-[1.15em] w-[2px] translate-y-[3px] bg-foreground ${state.typed === BRIEF.length || state.typed === 0 ? "animate-pulse" : ""}`} />}
              </p>
              <div className="mt-auto flex items-center justify-between gap-3">
                <span className="px-2 text-xs text-muted-foreground">Enter to send</span>
                <span
                  className={`grid size-9 place-items-center rounded-full bg-primary text-primary-foreground transition-[opacity,transform] duration-200 ${state.typed < 3 ? "opacity-30" : ""} ${state.sendHover ? "scale-105" : ""}`}
                >
                  <ArrowUp className="size-4" />
                </span>
              </div>
            </div>
            <div className="absolute flex flex-wrap gap-2 text-sm" style={{ left: COLUMN.x, top: COMPOSER.y + COMPOSER.h + 14, width: COLUMN.w }}>
              {["A bakery for people who can't eat gluten", "A two-person design studio"].map((example) => (
                <span key={example} className="rounded-full bg-card px-3 py-1.5 shadow-card">
                  {example}
                </span>
              ))}
            </div>
          </>
        )}
      </div>

      {state.canvas && (
        <div className="absolute inset-0 animate-in fade-in duration-500">
          <FilmCanvas cam={CAM}>
            <FilmFrame label="Starting names" cards={CARDS} />
            {STARTERS.map((name, i) => (
              <FilmCard key={name.name} name={name} at={CARDS[i]} hatch={150 + i * 80} />
            ))}
          </FilmCanvas>
          <FilmToolbar zoom={CAM.s} center={600} />
        </div>
      )}

      <FilmCursor cursorRef={cursorRef} pressRef={pressRef} ringRef={ringRef} boost={boost} hidden={reduced} />
    </div>
  );
}

function AgentLine({ top, children }: { top: number; children: React.ReactNode }) {
  return (
    <div className="absolute flex gap-3 animate-hatch" style={{ left: COLUMN.x, top, width: COLUMN.w }}>
      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-card shadow-card">
        <Mark className="size-5" />
      </span>
      <div className="min-w-0 pt-1">{children}</div>
    </div>
  );
}
