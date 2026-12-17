"use client";

import { useRef } from "react";
import { isClick, widthAfterDrag } from "@/lib/canvas/panel";

type Props = { width: number; open: boolean; onResize: (width: number) => void; onToggle: () => void };

/** The seam between canvas and panel: hover shows a grip, click opens or closes, drag resizes. */
export function PanelDivider({ width, open, onResize, onToggle }: Props) {
  const press = useRef<{ x: number; width: number; dragged: boolean } | null>(null);

  return (
    <div
      role="separator"
      aria-orientation="vertical"
      aria-label={open ? "Drag to resize the panel, click to hide it" : "Click to show the panel"}
      tabIndex={0}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") onToggle();
      }}
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        press.current = { x: event.clientX, width, dragged: false };
      }}
      onPointerMove={(event) => {
        const start = press.current;
        if (!start || !open) return;
        const dx = event.clientX - start.x;
        if (!start.dragged && isClick(dx)) return;
        start.dragged = true;
        onResize(widthAfterDrag(start.width, dx));
      }}
      onPointerUp={() => {
        if (press.current && !press.current.dragged) onToggle();
        press.current = null;
      }}
      title={open ? "Drag to resize, click to hide" : "Show panel"}
      className={`group absolute inset-y-0 z-30 hidden w-3 translate-x-1/2 touch-none items-center justify-center md:flex ${open ? "cursor-col-resize" : "cursor-pointer"}`}
      style={{ right: open ? width : 0 }}
    >
      <span className={`h-10 w-1 rounded-full bg-foreground/25 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 ${open ? "opacity-0" : "opacity-60"}`} />
    </div>
  );
}
