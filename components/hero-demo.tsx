"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { DESCRIBE_FILM, FilmDescribe, type FilmProps } from "./landing/film-describe";
import { FilmStage } from "./landing/film-engine";
import { FilmKeep, KEEP_FILM } from "./landing/film-keep";
import { FilmMix, MIX_FILM } from "./landing/film-mix";

const DEMOS: { key: string; title: string; caption: string; alt: string; duration: number; Film: (props: FilmProps) => React.ReactNode }[] = [
  { key: "start", title: "Describe it", caption: "One line in, eight names out.", alt: "Describing a project and getting eight names on the canvas", duration: DESCRIBE_FILM.duration, Film: FilmDescribe },
  { key: "mix", title: "Mix two names", caption: "Drop one on another, four hatch.", alt: "Dragging one name onto another to breed four new names", duration: MIX_FILM.duration, Film: FilmMix },
  { key: "keep", title: "Keep what you like", caption: "Read where the name comes from.", alt: "Keeping a name and opening its real history", duration: KEEP_FILM.duration, Film: FilmKeep },
];

function subscribeVisibility(change: () => void) {
  document.addEventListener("visibilitychange", change);
  return () => document.removeEventListener("visibilitychange", change);
}

/**
 * A short scripted film of the real app at a time, in a soft bezel, with tabs that fill up until the
 * next one. Each film runs only while the page is visible and the hero is on screen.
 */
export function HeroDemo() {
  const [active, setActive] = useState(0);
  const [onScreen, setOnScreen] = useState(false);
  const frame = useRef<HTMLDivElement | null>(null);
  const pageVisible = useSyncExternalStore(subscribeVisibility, () => document.visibilityState === "visible", () => false);
  const playing = onScreen && pageVisible;
  const demo = DEMOS[active];

  useEffect(() => {
    const element = frame.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting), { threshold: 0.25 });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const next = useCallback(() => setActive((i) => (i + 1) % DEMOS.length), []);

  return (
    <div>
      <div ref={frame} className="rounded-[18px] bg-card/70 p-1.5 shadow-float md:rounded-[28px] md:p-2.5">
        <div role="img" aria-label={demo.alt} className="overflow-hidden rounded-[13px] bg-background md:rounded-[20px]">
          <FilmStage>{(scale) => <demo.Film key={demo.key} playing={playing} onDone={next} boost={Math.min(2, Math.max(1, 0.6 / scale))} />}</FilmStage>
        </div>
      </div>
      <div className="mx-auto mt-6 grid max-w-4xl grid-cols-3 gap-1.5 md:mt-8 md:gap-3">
        {DEMOS.map((item, i) => {
          const on = i === active;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setActive(i)}
              aria-pressed={on}
              className={`flex flex-col gap-1 rounded-xl px-3 py-3 text-left transition-colors md:px-4 md:py-4 ${on ? "bg-card shadow-card" : "hover:bg-card/60"}`}
            >
              <span className={`text-xs tabular-nums ${on ? "text-accent-foreground" : "text-muted-foreground"}`}>0{i + 1}</span>
              <span className={`text-[13px] font-medium leading-tight md:text-[15px] ${on ? "text-foreground" : "text-muted-foreground"}`}>{item.title}</span>
              <span className="hidden text-sm text-muted-foreground md:block">{item.caption}</span>
              <span className="mt-2 h-0.5 overflow-hidden rounded-full bg-secondary">
                {on && (
                  <span
                    key={active}
                    className="animate-demo-progress block h-full bg-accent-foreground"
                    style={{ animationDuration: `${item.duration}ms`, animationPlayState: playing ? "running" : "paused" }}
                  />
                )}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
