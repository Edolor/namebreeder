"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";
import type { Point } from "@/lib/canvas/layout";

const CHANGED = "namebreeder:layout-changed";

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGED, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(CHANGED, onChange);
    window.removeEventListener("storage", onChange);
  };
}

function parse(raw: string): Record<string, Point> {
  try {
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

/** Where the person dragged each card, kept in this browser per board. */
export function useSavedLayout(boardKey: string) {
  const key = `namebreeder:layout:${boardKey}`;
  const raw = useSyncExternalStore(
    subscribe,
    () => localStorage.getItem(key) ?? "{}",
    () => "{}",
  );
  const moved = useMemo(() => parse(raw), [raw]);
  const move = useCallback(
    (id: string, point: Point) => {
      localStorage.setItem(key, JSON.stringify({ ...parse(localStorage.getItem(key) ?? "{}"), [id]: point }));
      window.dispatchEvent(new Event(CHANGED));
    },
    [key],
  );
  const reset = useCallback(() => {
    localStorage.removeItem(key);
    window.dispatchEvent(new Event(CHANGED));
  }, [key]);
  return { moved, move, reset };
}
