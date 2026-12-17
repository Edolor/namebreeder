"use client";

import { useRef, useState } from "react";

export type Activity = {
  id: number;
  title: string;
  steps: string[];
  reached: number;
  state: "working" | "done" | "failed";
  settled: boolean;
  results: string[];
};

const STEP_MS = 1100;
// How long a finished entry stays open before it shrinks to one line.
const SETTLE_MS = 6000;

/**
 * A running log of what the AI is doing. Steps are the real stages each request goes through;
 * they advance on a timer while the request runs, and the results are what the server reported.
 */
// A whole session of history; the panel scrolls once it outgrows its height.
const HISTORY = 50;

export function useActivity() {
  const [items, setItems] = useState<Activity[]>([]);
  const counter = useRef(0);

  function start(title: string, steps: string[]) {
    const id = ++counter.current;
    setItems((current) => [{ id, title, steps, reached: 0, state: "working" as const, settled: false, results: [] }, ...current].slice(0, HISTORY));
    const timer = setInterval(() => {
      setItems((current) =>
        current.map((item) => (item.id === id && item.state === "working" && item.reached < item.steps.length - 1 ? { ...item, reached: item.reached + 1 } : item)),
      );
    }, STEP_MS);
    return (outcome: { ok: boolean; results: string[] }) => {
      clearInterval(timer);
      setItems((current) =>
        current.map((item) =>
          item.id === id ? { ...item, reached: item.steps.length, state: outcome.ok ? "done" : "failed", results: outcome.results } : item,
        ),
      );
      setTimeout(() => setItems((current) => current.map((item) => (item.id === id ? { ...item, settled: true } : item))), SETTLE_MS);
    };
  }

  return { items, start, clear: () => setItems([]) };
}
