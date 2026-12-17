"use client";

import Image from "next/image";
import { useState } from "react";

const DEMOS = [
  { key: "start", title: "Describe it", body: "One line in, eight names out on your canvas.", src: "/demos/start.gif" },
  { key: "mix", title: "Mix two names", body: "Drag one onto another. Four new names hatch, linked to both.", src: "/demos/mix.gif" },
  { key: "keep", title: "Keep what you like", body: "Your taste builds up and the word's real history opens.", src: "/demos/keep.gif" },
];

/** Short recordings of the real app, so the idea needs no explaining. */
export function DemoReel() {
  const [active, setActive] = useState(0);
  const demo = DEMOS[active];
  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-2 sm:grid-cols-3">
        {DEMOS.map((item, i) => (
          <button
            key={item.key}
            onClick={() => setActive(i)}
            aria-pressed={i === active}
            className={`flex gap-3 rounded-2xl p-4 text-left transition-colors ${i === active ? "bg-card shadow-card" : "hover:bg-card/60"}`}
          >
            <span className={`grid size-6 shrink-0 place-items-center rounded-full text-xs font-semibold ${i === active ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground"}`}>
              {i + 1}
            </span>
            <span>
              <span className="block text-sm font-semibold">{item.title}</span>
              <span className="block text-[13px] text-muted-foreground">{item.body}</span>
            </span>
          </button>
        ))}
      </div>
      <div className="overflow-hidden rounded-2xl bg-card shadow-float">
        <Image key={demo.key} src={demo.src} alt={`${demo.title}: ${demo.body}`} width={1493} height={812} unoptimized className="h-auto w-full" />
      </div>
    </div>
  );
}
