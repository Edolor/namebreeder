"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode, type RefObject } from "react";

/** The internal stage every film is drawn on; the whole stage is scaled to fit its container. */
export const STAGE_W = 1200;
export const STAGE_H = 660;

export type Pt = { x: number; y: number };
/** Where the canvas sits on the stage: world point p is drawn at (ox + p.x * s, oy + p.y * s). */
export type Camera = { s: number; ox: number; oy: number };

export const onStage = (cam: Camera, p: Pt): Pt => ({ x: cam.ox + p.x * cam.s, y: cam.oy + p.y * cam.s });

/** One glide of the pointer, in stage pixels. `arc` bends the path sideways by that share of its length. */
export type Move = { at: number; to: Pt; dur: number; arc?: number };
export type Press = { at: number; kind: "down" | "up" | "click" };
export type Cue<S> = { at: number; set: (state: S) => S };
/** A card carried by the pointer between `start` and `end`, then glided back to `home` (world pixels). */
export type Drag = { start: number; end: number; grab: Pt; home: Pt; cam: Camera };

export type Film<S> = {
  duration: number;
  initial: S;
  from: Pt;
  moves: Move[];
  presses: Press[];
  cues: Cue<S>[];
  drag?: Drag;
};

const GLIDE = "cubic-bezier(0.22, 1, 0.36, 1)";

/** Solves a CSS cubic-bezier for x, so the pointer eases exactly like the canvas glides. */
function bezier(x1: number, y1: number, x2: number, y2: number): (t: number) => number {
  const cx = 3 * x1;
  const bx = 3 * (x2 - x1) - cx;
  const ax = 1 - cx - bx;
  const cy = 3 * y1;
  const by = 3 * (y2 - y1) - cy;
  const ay = 1 - cy - by;
  const sampleX = (u: number) => ((ax * u + bx) * u + cx) * u;
  const sampleY = (u: number) => ((ay * u + by) * u + cy) * u;
  const slopeX = (u: number) => (3 * ax * u + 2 * bx) * u + cx;
  return (t: number) => {
    if (t <= 0) return 0;
    if (t >= 1) return 1;
    let u = t;
    for (let i = 0; i < 8; i++) {
      const error = sampleX(u) - t;
      const slope = slopeX(u);
      if (Math.abs(error) < 1e-5) break;
      if (Math.abs(slope) < 1e-6) break;
      u -= error / slope;
    }
    let lo = 0;
    let hi = 1;
    if (Math.abs(sampleX(u) - t) > 1e-4) {
      u = t;
      for (let i = 0; i < 24; i++) {
        if (sampleX(u) < t) lo = u;
        else hi = u;
        u = (lo + hi) / 2;
      }
    }
    return sampleY(u);
  };
}

// A hand leaves gently and lands softly: a short ease in, then the long canvas landing.
const ease = bezier(0.3, 0, 0.15, 1);

/** Where the pointer is at time t: each move starts from where the last one ended, along a slight arc. */
export function pointerAt(film: Pick<Film<unknown>, "from" | "moves">, t: number): Pt {
  let at = film.from;
  film.moves.forEach((move, i) => {
    if (t < move.at) return;
    const p = Math.min(1, (t - move.at) / move.dur);
    if (p >= 1) {
      at = move.to;
      return;
    }
    const k = ease(p);
    const dx = move.to.x - at.x;
    const dy = move.to.y - at.y;
    const arc = move.arc ?? (i % 2 === 0 ? 0.14 : -0.1);
    const control = { x: at.x + dx / 2 - dy * arc, y: at.y + dy / 2 + dx * arc };
    const a = (1 - k) * (1 - k);
    const b = 2 * k * (1 - k);
    const c = k * k;
    at = { x: a * at.x + b * control.x + c * move.to.x, y: a * at.y + b * control.y + c * move.to.y };
  });
  return at;
}

const translate = (p: Pt) => `translate3d(${p.x.toFixed(2)}px, ${p.y.toFixed(2)}px, 0)`;

function subscribeMotion(change: () => void) {
  const query = window.matchMedia("(prefers-reduced-motion: reduce)");
  query.addEventListener("change", change);
  return () => query.removeEventListener("change", change);
}

/** True when the person asked their system for less motion. */
export function useReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeMotion,
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
}

export type FilmRefs = {
  cursorRef: RefObject<HTMLDivElement | null>;
  pressRef: RefObject<HTMLDivElement | null>;
  ringRef: RefObject<HTMLSpanElement | null>;
  carryRef: RefObject<HTMLDivElement | null>;
};

/**
 * Plays a film: one clock driven by requestAnimationFrame that fires the scene's cues as state
 * changes and moves the pointer (and any carried card) by writing transforms straight to the DOM,
 * so the glide never waits on React. The clock only runs while `playing`, so pausing is exact.
 * With reduced motion the scene shows its final state and nothing moves.
 */
export function useFilm<S>(film: Film<S>, playing: boolean, onDone: () => void): { state: S; reduced: boolean } & FilmRefs {
  const reduced = useReducedMotion();
  const [state, setState] = useState(film.initial);
  const final = useMemo(() => film.cues.reduce((s, cue) => cue.set(s), film.initial), [film]);
  const cursor = useRef<HTMLDivElement | null>(null);
  const press = useRef<HTMLDivElement | null>(null);
  const ring = useRef<HTMLSpanElement | null>(null);
  const carry = useRef<HTMLDivElement | null>(null);
  const elapsed = useRef(0);
  const cueIndex = useRef(0);
  const pressIndex = useRef(0);
  const dropped = useRef(false);
  const done = useRef(false);
  const finish = useRef(onDone);

  useEffect(() => {
    finish.current = onDone;
  }, [onDone]);

  // Place the pointer and the carried card before the first paint, so nothing flashes at the corner.
  useLayoutEffect(() => {
    if (cursor.current) cursor.current.style.transform = translate(pointerAt(film, elapsed.current));
    if (carry.current && film.drag) carry.current.style.transform = translate(film.drag.home);
  }, [film]);

  useEffect(() => {
    if (!playing) return;
    let frame = 0;
    let last: number | null = null;

    const pressOnce = (kind: Press["kind"]) => {
      const scale = kind === "down" ? ["scale(1)", "scale(0.9)"] : kind === "up" ? ["scale(0.9)", "scale(1)"] : ["scale(1)", "scale(0.9)", "scale(1)"];
      press.current?.animate(
        scale.map((transform) => ({ transform })),
        { duration: kind === "click" ? 260 : kind === "down" ? 130 : 200, easing: "ease-out", fill: "forwards" },
      );
      if (kind !== "up") {
        ring.current?.animate(
          [
            { transform: "translate(-50%, -50%) scale(0.25)", opacity: 0.6 },
            { transform: "translate(-50%, -50%) scale(1)", opacity: 0 },
          ],
          { duration: 560, easing: GLIDE, fill: "forwards" },
        );
      }
    };

    const tick = (now: number) => {
      // A long gap means the tab slept; carry on from where it was instead of jumping ahead.
      const step = last === null ? 0 : Math.min(now - last, 50);
      last = now;
      elapsed.current += step;
      const t = elapsed.current;

      if (!reduced) {
        const due: Cue<S>[] = [];
        while (cueIndex.current < film.cues.length && film.cues[cueIndex.current].at <= t) due.push(film.cues[cueIndex.current++]);
        if (due.length) setState((s) => due.reduce((next, cue) => cue.set(next), s));

        while (pressIndex.current < film.presses.length && film.presses[pressIndex.current].at <= t) pressOnce(film.presses[pressIndex.current++].kind);

        const at = pointerAt(film, t);
        if (cursor.current) {
          cursor.current.style.transform = translate(at);
          const drag = film.drag;
          cursor.current.dataset.grab = drag && t >= drag.start && t < drag.end ? "true" : "false";
        }

        const drag = film.drag;
        if (drag && carry.current) {
          if (t >= drag.start && t < drag.end) {
            carry.current.style.transition = "none";
            carry.current.style.transform = translate({ x: (at.x - drag.cam.ox) / drag.cam.s - drag.grab.x, y: (at.y - drag.cam.oy) / drag.cam.s - drag.grab.y });
          } else if (t >= drag.end && !dropped.current) {
            dropped.current = true;
            carry.current.style.transition = `transform 650ms ${GLIDE}`;
            carry.current.style.transform = translate(drag.home);
          }
        }
      }

      if (t >= film.duration && !done.current) {
        done.current = true;
        finish.current();
      }
      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [film, playing, reduced]);

  return { state: reduced ? final : state, reduced, cursorRef: cursor, pressRef: press, ringRef: ring, carryRef: carry };
}

/**
 * The pointer: an ink arrow with a white edge and a soft shadow, which closes into a hand while it
 * carries a card. `boost` keeps it readable when the stage is scaled down on small screens.
 */
export function FilmCursor({ cursorRef, pressRef, ringRef, boost, hidden }: Omit<FilmRefs, "carryRef"> & { boost: number; hidden: boolean }) {
  return (
    <div ref={cursorRef} data-grab="false" className={`group pointer-events-none absolute left-0 top-0 z-50 ${hidden ? "hidden" : ""}`} aria-hidden>
      <div style={{ transform: `scale(${boost})`, transformOrigin: "0 0" }}>
        <span ref={ringRef} className="absolute left-0 top-0 size-11 rounded-full border-2 border-accent-foreground/60 bg-accent-foreground/15 opacity-0" />
        <div ref={pressRef} style={{ transformOrigin: "4px 3px" }} className="relative drop-shadow-[0_2px_4px_rgb(16_16_20/0.28)]">
          <svg width="26" height="28" viewBox="0 0 26 28" className="block group-data-[grab=true]:hidden" style={{ marginLeft: -3, marginTop: -2 }}>
            <path
              d="M4.2 2.6 L4.2 21.4 Q4.2 22.6 5.2 21.9 L9.6 18.1 L12.6 24.6 Q13 25.4 13.8 25 L16.2 23.9 Q17 23.5 16.6 22.7 L13.7 16.4 L19.6 16 Q20.8 15.9 19.9 15 L5.6 1.8 Q4.2 0.8 4.2 2.6 Z"
              fill="hsl(var(--foreground))"
              stroke="white"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
          </svg>
          <svg width="28" height="28" viewBox="0 0 28 28" className="hidden group-data-[grab=true]:block" style={{ marginLeft: -12, marginTop: -10 }}>
            <path
              d="M8.5 11.5 Q8.5 9.4 10.3 9.4 Q12 9.4 12 11 L12 10.2 Q12 8.4 13.8 8.4 Q15.6 8.4 15.6 10.2 L15.6 10.8 Q15.8 9.2 17.4 9.2 Q19.2 9.2 19.2 11 L19.2 11.8 Q19.5 10.6 20.9 10.6 Q22.6 10.6 22.6 12.4 L22.6 17.5 Q22.6 24.6 15.8 24.6 L14 24.6 Q10.4 24.6 8.2 21.4 L5.6 17.6 Q4.8 16.2 6.1 15.4 Q7.3 14.8 8.5 16 Z"
              fill="hsl(var(--foreground))"
              stroke="white"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </div>
    </div>
  );
}

/** Measures its box and scales a fixed 1200 x 660 stage to fill it, so the film never reflows. */
export function FilmStage({ children }: { children: (scale: number) => ReactNode }) {
  const box = useRef<HTMLDivElement | null>(null);
  const [scale, setScale] = useState<number | null>(null);

  useEffect(() => {
    const element = box.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => setScale(entry.contentRect.width / STAGE_W));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={box} className="relative w-full overflow-hidden" style={{ aspectRatio: `${STAGE_W} / ${STAGE_H}` }}>
      {scale !== null && (
        <div className="absolute left-0 top-0 origin-top-left" style={{ width: STAGE_W, height: STAGE_H, transform: `scale(${scale})` }}>
          {children(scale)}
        </div>
      )}
    </div>
  );
}
