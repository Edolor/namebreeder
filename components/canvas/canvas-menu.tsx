"use client";

import { useEffect, useRef } from "react";
import type { MenuAction, MenuItem } from "@/lib/canvas/context-menu";

type Props = { at: { x: number; y: number }; title?: string; items: MenuItem[]; onPick: (id: MenuAction) => void; onClose: () => void };

const MENU_WIDTH = 220;

/** The right-click menu. Closes on a pick, Esc, a click elsewhere, or a scroll. */
export function CanvasMenu({ at, title, items, onPick, onClose }: Props) {
  const menu = useRef<HTMLDivElement>(null);

  useEffect(() => {
    menu.current?.querySelector("button")?.focus();
    const close = (event: Event) => {
      if (event instanceof KeyboardEvent && event.key !== "Escape") return;
      if (event.type === "pointerdown" && menu.current?.contains(event.target as Node)) return;
      onClose();
    };
    window.addEventListener("keydown", close);
    window.addEventListener("pointerdown", close);
    window.addEventListener("wheel", close);
    window.addEventListener("resize", close);
    return () => {
      window.removeEventListener("keydown", close);
      window.removeEventListener("pointerdown", close);
      window.removeEventListener("wheel", close);
      window.removeEventListener("resize", close);
    };
  }, [onClose]);

  // Keep the whole menu on screen near the edges.
  const left = Math.min(at.x, window.innerWidth - MENU_WIDTH - 8);
  const top = Math.min(at.y, window.innerHeight - (items.length * 36 + (title ? 44 : 12)) - 8);

  return (
    <div
      ref={menu}
      role="menu"
      aria-label={title ?? "Canvas"}
      onContextMenu={(event) => event.preventDefault()}
      // Pressing here must not start a canvas pan, which would take the click away from the item.
      onPointerDown={(event) => event.stopPropagation()}
      className="fixed z-50 flex flex-col rounded-xl bg-card p-1.5 shadow-float animate-hatch"
      style={{ left, top, width: MENU_WIDTH }}
    >
      {title && <p className="truncate px-2.5 pb-1 pt-1.5 font-display text-sm font-bold">{title}</p>}
      {items.map((item) => (
        <button
          key={item.id}
          role="menuitem"
          onClick={() => onPick(item.id)}
          className="rounded-lg px-2.5 py-2 text-left text-sm font-medium outline-none hover:bg-secondary focus-visible:bg-secondary"
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}
