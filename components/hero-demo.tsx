"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

const DEMOS = [
  { key: "start", title: "Describe it", alt: "Describing a project and getting eight names on the canvas", src: "/demos/start.gif" },
  { key: "mix", title: "Mix two names", alt: "Dragging one name onto another to breed four new names", src: "/demos/mix.gif" },
  { key: "keep", title: "Keep what you like", alt: "Keeping a name and opening its real history", src: "/demos/keep.gif" },
];

const ADVANCE_MS = 9000;

/** One recording of the real app at a time, framed like an app window. */
export function HeroDemo() {
  const [active, setActive] = useState(0);
  const demo = DEMOS[active];

  // Depending on `active` restarts the timer after a manual pick, so it never jumps right away.
  useEffect(() => {
    const timer = window.setTimeout(() => setActive((i) => (i + 1) % DEMOS.length), ADVANCE_MS);
    return () => window.clearTimeout(timer);
  }, [active]);

  return (
    <div className="flex flex-col gap-4">
      <div className="overflow-hidden rounded-2xl bg-card shadow-float">
        <div className="flex gap-1.5 bg-secondary/70 px-4 py-2.5">
          <span className="size-2.5 rounded-full bg-muted-foreground/30" />
          <span className="size-2.5 rounded-full bg-muted-foreground/30" />
          <span className="size-2.5 rounded-full bg-muted-foreground/30" />
        </div>
        <Image key={demo.key} src={demo.src} alt={demo.alt} width={1493} height={812} unoptimized priority className="h-auto w-full" />
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        {DEMOS.map((item, i) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setActive(i)}
            aria-pressed={i === active}
            className={`flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-medium transition-colors ${i === active ? "bg-card text-foreground shadow-card" : "text-muted-foreground hover:bg-card/60"}`}
          >
            <span className={`size-2 rounded-full ${i === active ? "bg-primary" : "bg-muted-foreground/40"}`} />
            {item.title}
          </button>
        ))}
      </div>
    </div>
  );
}
