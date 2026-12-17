"use client";

import { X } from "lucide-react";

const STEPS = [
  { title: "Drag one name onto another", body: "Or press Breed, then pick two. Their meanings and sounds get crossed." },
  { title: "Four new names hatch", body: "Each is linked to its parents, so you can see where it came from." },
  { title: "Keep or pass", body: "Your taste builds up, and every new batch learns from it." },
];

export function Guide({ onClose }: { onClose: () => void }) {
  return (
    <div onPointerDown={(e) => e.stopPropagation()} className="absolute right-4 top-4 z-30 w-[300px] max-w-[calc(100%-2rem)] animate-hatch rounded-2xl bg-card p-5 shadow-float">
      <div className="flex items-start justify-between">
        <p className="name-type text-lg">How this works</p>
        <button onClick={onClose} aria-label="Close the guide" className="grid size-7 place-items-center rounded-lg text-muted-foreground hover:bg-secondary">
          <X className="size-4" />
        </button>
      </div>
      <ol className="mt-4 flex flex-col gap-4">
        {STEPS.map((step, i) => (
          <li key={step.title} className="flex gap-3">
            <span className="grid size-6 shrink-0 place-items-center rounded-full bg-accent text-xs font-semibold text-accent-foreground">{i + 1}</span>
            <span>
              <span className="block text-sm font-semibold">{step.title}</span>
              <span className="block text-[13px] text-muted-foreground">{step.body}</span>
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
