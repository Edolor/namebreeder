"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

const DEMOS = [
  { key: "start", title: "Describe it", caption: "One line in, eight names out.", alt: "Describing a project and getting eight names on the canvas", src: "/demos/start.gif" },
  { key: "mix", title: "Mix two names", caption: "Drop one on another, four hatch.", alt: "Dragging one name onto another to breed four new names", src: "/demos/mix.gif" },
  { key: "keep", title: "Keep what you like", caption: "Read where the name comes from.", alt: "Keeping a name and opening its real history", src: "/demos/keep.gif" },
];

const ADVANCE_MS = 9000;

/** One recording of the real app at a time, in a soft bezel, with tabs that fill up until the next one. */
export function HeroDemo() {
  const [active, setActive] = useState(0);
  const demo = DEMOS[active];

  // Depending on `active` restarts the timer after a manual pick, so it never jumps right away.
  useEffect(() => {
    const timer = window.setTimeout(() => setActive((i) => (i + 1) % DEMOS.length), ADVANCE_MS);
    return () => window.clearTimeout(timer);
  }, [active]);

  return (
    <div>
      <div className="rounded-[18px] bg-card/70 p-1.5 shadow-float md:rounded-[28px] md:p-2.5">
        <div className="overflow-hidden rounded-[13px] bg-background md:rounded-[20px]">
          <Image key={demo.key} src={demo.src} alt={demo.alt} width={1493} height={812} unoptimized priority className="h-auto w-full" />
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
                {on && <span key={active} className="animate-demo-progress block h-full bg-accent-foreground" style={{ animationDuration: `${ADVANCE_MS}ms` }} />}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
