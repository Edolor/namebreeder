"use client";

import { LayoutGrid, Maximize, Minus, MousePointer2, Plus, ThumbsDown, ThumbsUp } from "lucide-react";
import { MixIcon } from "./mix-icon";
import type { CanvasControls } from "./canvas-surface";

type Props = {
  controls: CanvasControls;
  breeding: boolean;
  hint: string | null;
  canRate: boolean;
  onSelectMode: () => void;
  onBreedMode: () => void;
  onKeep: () => void;
  onPass: () => void;
  /** Set when cards were moved by hand; puts them back in order. */
  onTidy?: () => void;
};

const tool = "grid size-9 place-items-center rounded-lg transition-colors disabled:opacity-35";

export function Toolbar({ controls, breeding, hint, canRate, onSelectMode, onBreedMode, onKeep, onPass, onTidy }: Props) {
  return (
    <div onPointerDown={(e) => e.stopPropagation()} className="absolute bottom-5 left-1/2 z-40 flex -translate-x-1/2 flex-col items-center gap-2">
      {hint && <p className="animate-hatch rounded-full bg-foreground px-4 py-2 text-sm font-medium text-background shadow-float">{hint}</p>}
      <div className="flex items-center gap-1 rounded-2xl bg-card p-1.5 shadow-float">
        <button onClick={onSelectMode} title="Select (V)" aria-label="Select" className={`${tool} ${breeding ? "hover:bg-secondary" : "bg-accent text-accent-foreground"}`}>
          <MousePointer2 className="size-[18px]" />
        </button>
        <button onClick={onBreedMode} title="Mix two names (B)" aria-label="Mix two names" className={`${tool} ${breeding ? "bg-primary text-primary-foreground" : "hover:bg-secondary"}`}>
          <MixIcon className="size-[18px]" />
        </button>
        <span className="mx-1 h-6 w-px bg-border" />
        <button onClick={onKeep} disabled={!canRate} title="Keep it (K)" aria-label="Keep it" className={`${tool} hover:bg-secondary`}>
          <ThumbsUp className="size-[18px]" />
        </button>
        <button onClick={onPass} disabled={!canRate} title="Not for me (X)" aria-label="Not for me" className={`${tool} hover:bg-secondary`}>
          <ThumbsDown className="size-[18px]" />
        </button>
        <span className="mx-1 h-6 w-px bg-border" />
        <button onClick={controls.zoomOut} title="Zoom out" aria-label="Zoom out" className={`${tool} hover:bg-secondary`}>
          <Minus className="size-4" />
        </button>
        <span className="w-11 text-center text-xs font-medium tabular-nums text-muted-foreground">{Math.round(controls.scale * 100)}%</span>
        <button onClick={controls.zoomIn} title="Zoom in" aria-label="Zoom in" className={`${tool} hover:bg-secondary`}>
          <Plus className="size-4" />
        </button>
        <button onClick={controls.fit} title="Show everything" aria-label="Show everything" className={`${tool} hover:bg-secondary`}>
          <Maximize className="size-4" />
        </button>
        {onTidy && (
          <button onClick={onTidy} title="Tidy up: put moved cards back in order" aria-label="Tidy up" className={`${tool} hover:bg-secondary`}>
            <LayoutGrid className="size-4" />
          </button>
        )}
      </div>
    </div>
  );
}
