"use client";

import { Maximize2, Minimize2 } from "lucide-react";

export function TryFullScreenButton({ fullScreen, onToggle }: { fullScreen: boolean; onToggle: () => void }) {
  const Icon = fullScreen ? Minimize2 : Maximize2;
  const label = fullScreen ? "Exit full screen" : "Full screen";
  return (
    <button
      onPointerDown={(event) => event.stopPropagation()}
      onClick={onToggle}
      aria-label={label}
      title={fullScreen ? "Exit full screen (Esc)" : "Full screen"}
      className={`absolute right-4 top-4 z-[60] flex items-center gap-2 rounded-full px-3 py-2 text-sm font-medium shadow-float transition-colors sm:px-4 ${
        fullScreen ? "bg-foreground text-background hover:opacity-90" : "bg-card/95 text-foreground backdrop-blur hover:bg-secondary"
      }`}
    >
      <Icon className="size-4" />
      <span className={fullScreen ? "" : "hidden sm:inline"}>{label}</span>
    </button>
  );
}
