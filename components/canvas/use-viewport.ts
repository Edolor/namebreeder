"use client";

import { useCallback, useRef, useState } from "react";
import { NODE_HEIGHT, NODE_WIDTH, type Point } from "@/lib/canvas/layout";

export type Viewport = { x: number; y: number; scale: number };

const MIN_SCALE = 0.3;
const MAX_SCALE = 1.8;
const FIT_PADDING = 72;
const GLIDE_MS = 700;

const clamp = (value: number) => Math.min(MAX_SCALE, Math.max(MIN_SCALE, value));

/** Pan and zoom state for the canvas, in screen pixels and a scale factor. */
export function useViewport() {
  const [view, setFramedView] = useState<Viewport>({ x: 40, y: 40, scale: 1 });
  // True while the camera eases to a framed view; hand panning and zooming stay instant.
  const [gliding, setGliding] = useState(false);
  const glideTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const frame = useRef<HTMLDivElement>(null);
  // Set once the person pans or zooms; from then on automatic framing leaves their view alone.
  const moved = useRef(false);
  const isMoved = useCallback(() => moved.current, []);
  const hold = useCallback(() => {
    moved.current = true;
  }, []);

  const setView = useCallback((next: Viewport | ((current: Viewport) => Viewport)) => {
    moved.current = true;
    setGliding(false);
    setFramedView(next);
  }, []);

  const zoomAt = useCallback((factor: number, screen?: Point) => {
    moved.current = true;
    setGliding(false);
    setFramedView((current) => {
      const rect = frame.current?.getBoundingClientRect();
      const anchor = screen ?? { x: (rect?.width ?? 0) / 2, y: (rect?.height ?? 0) / 2 };
      const scale = clamp(current.scale * factor);
      const ratio = scale / current.scale;
      return { scale, x: anchor.x - (anchor.x - current.x) * ratio, y: anchor.y - (anchor.y - current.y) * ratio };
    });
  }, []);

  const fitTo = useCallback((points: Point[], maxScale = 1) => {
    const rect = frame.current?.getBoundingClientRect();
    if (!rect || points.length === 0) return;
    const minX = Math.min(...points.map((p) => p.x));
    const minY = Math.min(...points.map((p) => p.y));
    const width = Math.max(...points.map((p) => p.x)) + NODE_WIDTH - minX;
    const height = Math.max(...points.map((p) => p.y)) + NODE_HEIGHT - minY;
    const scale = clamp(Math.min(maxScale, (rect.width - FIT_PADDING * 2) / width, (rect.height - FIT_PADDING * 2) / height));
    setGliding(true);
    clearTimeout(glideTimer.current);
    glideTimer.current = setTimeout(() => setGliding(false), GLIDE_MS);
    setFramedView({ scale, x: (rect.width - width * scale) / 2 - minX * scale, y: (rect.height - height * scale) / 2 - minY * scale });
  }, []);

  const toCanvas = useCallback(
    (clientX: number, clientY: number): Point => {
      const rect = frame.current?.getBoundingClientRect();
      return { x: (clientX - (rect?.left ?? 0) - view.x) / view.scale, y: (clientY - (rect?.top ?? 0) - view.y) / view.scale };
    },
    [view],
  );

  return { view, gliding, setView, frame, zoomAt, fitTo, toCanvas, isMoved, hold };
}
