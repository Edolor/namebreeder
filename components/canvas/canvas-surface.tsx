"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { layoutNames, nearestFree, NODE_HEIGHT, NODE_WIDTH, type Point } from "@/lib/canvas/layout";
import type { NameRow } from "@/lib/types";
import { LineageLines } from "./lineage-lines";
import type { BestDomain } from "@/lib/domains/domains";
import { frameAround, type Frame } from "@/lib/canvas/groups";
import { GhostNode, NameNode } from "./name-node";
import { useViewport } from "./use-viewport";

const DRAG_THRESHOLD = 5;
const HATCH_COUNT = 4;
const HATCH_STAGGER_MS = 90;

export type CanvasControls = { zoomIn: () => void; zoomOut: () => void; fit: () => void; scale: number };

type Props = {
  names: NameRow[];
  /** Best free domain per name and the spellings checked to find it; missing while checking. */
  domains?: Record<string, BestDomain>;
  moved: Record<string, Point>;
  selectedId: string | null;
  pendingPair: [string, string] | null;
  freshIds: Set<string>;
  onSelect: (id: string | null) => void;
  onMove: (id: string, point: Point) => void;
  onBreed: (a: string, b: string) => void;
  onRate: (id: string, status: NameRow["status"]) => void;
  onBreedWith: (id: string) => void;
  overlay: (controls: CanvasControls) => React.ReactNode;
  /** On a page that scrolls, the wheel must keep scrolling the page; the canvas then pans by dragging. */
  wheelPans?: boolean;
  /** A right click, on a name or (with null) on empty canvas, at the pointer's place on screen. */
  onMenu?: (nameId: string | null, at: Point) => void;
  /** Limits which cards a dragged card can be dropped on; the others dim while dragging. */
  canDrop?: (dragId: string, targetId: string) => boolean;
};

type Drag = { id: string; grab: Point; current: Point; moved: boolean; target: string | null };

export function CanvasSurface(props: Props) {
  const { names, moved, selectedId, pendingPair, freshIds, wheelPans = true } = props;
  const { view, gliding, setView, frame, zoomAt, fitTo, toCanvas, isMoved, hold } = useViewport();
  const [drag, setDrag] = useState<Drag | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const pan = useRef<{ client: Point; view: typeof view; moved: boolean } | null>(null);

  const positions = useMemo(() => {
    const ghosts = pendingPair
      ? Array.from({ length: HATCH_COUNT }, (_, i) => ({ id: `ghost-${i}`, parent_a: pendingPair[0], parent_b: pendingPair[1], created_at: "9999" }))
      : [];
    return layoutNames([...names, ...ghosts], moved);
  }, [names, moved, pendingPair]);

  const positionOf = (id: string) => (drag?.id === id && drag.moved ? drag.current : positions[id]);
  const fitAll = () => fitTo(names.map((name) => positions[name.id]));

  // Keep everything framed while the canvas settles into its size, until the person pans or zooms.
  const latestPoints = useRef<Point[]>([]);
  useEffect(() => {
    latestPoints.current = names.map((name) => positions[name.id]);
  }, [names, positions]);
  useEffect(() => {
    const element = frame.current;
    if (!element) return;
    const observer = new ResizeObserver(() => {
      if (!isMoved()) fitTo(latestPoints.current);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [fitTo, frame, isMoved]);

  // Bring each new batch into view with its parents.
  const focused = useRef("");
  useEffect(() => {
    const key = [...freshIds].join();
    if (!key || focused.current === key) return;
    focused.current = key;
    const focus = names.filter((name) => freshIds.has(name.id));
    const parents = focus.flatMap((name) => [name.parent_a, name.parent_b]).filter((id): id is string => !!id);
    const points = [...focus.map((name) => name.id), ...parents].map((id) => positions[id]).filter(Boolean);
    requestAnimationFrame(() => fitTo(points, 1));
  }, [fitTo, freshIds, names, positions]);

  // Registered by hand because React's wheel listener is passive and cannot stop the page zooming.
  useEffect(() => {
    const element = frame.current;
    if (!element) return;
    const onWheel = (event: WheelEvent) => {
      // Panels floating over the canvas, like the activity log, scroll themselves.
      if (event.target instanceof Element && event.target.closest("[data-own-scroll]")) return;
      const zooming = event.ctrlKey || event.metaKey;
      if (!zooming && !wheelPans) return;
      event.preventDefault();
      const rect = element.getBoundingClientRect();
      if (event.ctrlKey || event.metaKey) {
        zoomAt(Math.exp(-event.deltaY * 0.01), { x: event.clientX - rect.left, y: event.clientY - rect.top });
      } else {
        setView((current) => ({ ...current, x: current.x - event.deltaX, y: current.y - event.deltaY }));
      }
    };
    element.addEventListener("wheel", onWheel, { passive: false });
    return () => element.removeEventListener("wheel", onWheel);
  }, [frame, setView, zoomAt, wheelPans]);

  function nodeAt(point: Point, except: string): string | null {
    const hit = names.find((name) => {
      const at = positions[name.id];
      if (props.canDrop && !props.canDrop(except, name.id)) return false;
      return name.id !== except && point.x >= at.x && point.x <= at.x + NODE_WIDTH && point.y >= at.y && point.y <= at.y + NODE_HEIGHT;
    });
    return hit?.id ?? null;
  }

  // Once the person presses on the board, automatic framing stops so nothing slides under the cursor.
  function startNodeDrag(event: React.PointerEvent, id: string) {
    event.stopPropagation();
    if (event.button !== 0) return;
    hold();
    frame.current?.setPointerCapture(event.pointerId);
    const point = toCanvas(event.clientX, event.clientY);
    const at = positions[id];
    setDrag({ id, grab: { x: point.x - at.x, y: point.y - at.y }, current: at, moved: false, target: null });
  }

  function startPan(event: React.PointerEvent) {
    if (event.button !== 0) return;
    hold();
    frame.current?.setPointerCapture(event.pointerId);
    pan.current = { client: { x: event.clientX, y: event.clientY }, view, moved: false };
  }

  function onPointerMove(event: React.PointerEvent) {
    if (drag) {
      const point = toCanvas(event.clientX, event.clientY);
      const current = { x: point.x - drag.grab.x, y: point.y - drag.grab.y };
      const moved = drag.moved || Math.hypot(current.x - positions[drag.id].x, current.y - positions[drag.id].y) > DRAG_THRESHOLD;
      setDrag({ ...drag, current, moved, target: moved ? nodeAt(point, drag.id) : null });
    } else if (pan.current) {
      const dx = event.clientX - pan.current.client.x;
      const dy = event.clientY - pan.current.client.y;
      if (Math.hypot(dx, dy) > DRAG_THRESHOLD) pan.current.moved = true;
      setView({ ...pan.current.view, x: pan.current.view.x + dx, y: pan.current.view.y + dy });
    }
  }

  function onPointerUp(event: React.PointerEvent) {
    if (drag) {
      // Read the target where the pointer was let go: the last move event may not have landed there.
      const target = drag.moved ? nodeAt(toCanvas(event.clientX, event.clientY), drag.id) : null;
      if (!drag.moved) props.onSelect(drag.id);
      else if (target) props.onBreed(drag.id, target);
      else props.onMove(drag.id, nearestFree(drag.current, names.filter((name) => name.id !== drag.id).map((name) => positions[name.id])));
      setDrag(null);
    } else if (pan.current) {
      if (!pan.current.moved) props.onSelect(null);
      pan.current = null;
    }
  }

  const groups = new Map<string, NameRow[]>();
  // Oldest first, so rounds are numbered in the order they were bred.
  for (const name of [...names].sort((x, y) => x.created_at.localeCompare(y.created_at))) {
    if (!name.parent_a || !name.parent_b || !positions[name.parent_a] || !positions[name.parent_b]) continue;
    const key = familyKey(name);
    groups.set(key, [...(groups.get(key) ?? []), name]);
  }
  const nameOf = (id: string) => names.find((name) => name.id === id)?.name ?? "";
  const frames = [
    frameAround("Starting names", names.filter((name) => !name.parent_a).map((name) => positionOf(name.id))),
    ...[...groups.values()].map((children, i) => frameAround(`Round ${i + 1} · ${nameOf(children[0].parent_a!)} × ${nameOf(children[0].parent_b!)}`, children.map((child) => positionOf(child.id)))),
  ].filter((frame): frame is Frame => frame !== null);
  const families = [...groups].map(([key, children]) => {
    const parentIds = [children[0].parent_a!, children[0].parent_b!];
    return {
      id: key,
      parents: parentIds.map(positionOf),
      children: children.map((child) => positionOf(child.id)),
      // A family's long parent lines show only while one of its cards is in focus, or just after it hatched.
      highlighted: [...parentIds, ...children.map((child) => child.id)].some((id) => id === selectedId || id === hoveredId || freshIds.has(id)),
    };
  });

  return (
    <div
      ref={frame}
      onPointerDown={startPan}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onContextMenu={(event) => {
        if (!props.onMenu) return;
        event.preventDefault();
        const card = event.target instanceof Element ? event.target.closest("[data-node]") : null;
        props.onMenu(card?.getAttribute("data-node") ?? null, { x: event.clientX, y: event.clientY });
      }}
      className="canvas-dots relative h-full w-full cursor-default touch-none overflow-hidden"
      style={{ backgroundSize: `${22 * view.scale}px ${22 * view.scale}px`, backgroundPosition: `${view.x}px ${view.y}px` }}
    >
      <div className={`absolute left-0 top-0 origin-top-left ${gliding ? "glide" : ""}`} style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.scale})` }}>
        {frames.map((frame) => (
          <div key={frame.label} className="glide-shape pointer-events-none absolute rounded-2xl bg-foreground/[0.035]" style={{ left: frame.x, top: frame.y, width: frame.width, height: frame.height }}>
            <span className="absolute left-3.5 top-1.5 whitespace-nowrap text-[11px] font-semibold text-muted-foreground">{frame.label}</span>
          </div>
        ))}
        <LineageLines families={families} cards={names.map((name) => positionOf(name.id))} />
        {names.map((name) => (
          <NameNode
            key={name.id}
            name={name}
            at={positionOf(name.id)}
            selected={selectedId === name.id}
            dropTarget={drag?.target === name.id}
            dragging={drag?.id === name.id && drag.moved}
            dimmed={!!drag?.moved && !!props.canDrop && drag.id !== name.id && !props.canDrop(drag.id, name.id)}
            fresh={freshIds.has(name.id)}
            hatchDelay={[...freshIds].indexOf(name.id) * HATCH_STAGGER_MS}
            domain={props.domains?.[name.id]}
            showDomain={!!props.domains}
            onPointerDown={(event) => startNodeDrag(event, name.id)}
            onHover={(over) => setHoveredId(over ? name.id : null)}
            onRate={(status) => props.onRate(name.id, status)}
            onBreedWith={() => props.onBreedWith(name.id)}
          />
        ))}
        {pendingPair && Array.from({ length: HATCH_COUNT }, (_, i) => <GhostNode key={i} at={positions[`ghost-${i}`]} />)}
      </div>
      {props.overlay({ zoomIn: () => zoomAt(1.2), zoomOut: () => zoomAt(1 / 1.2), fit: fitAll, scale: view.scale })}
    </div>
  );
}

// Names bred together share both parents and the second they were saved.
function familyKey(name: NameRow): string {
  return `${name.parent_a}|${name.parent_b}|${name.created_at.slice(0, 19)}`;
}
