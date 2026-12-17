import { Globe, Maximize, Minus, MousePointer2, Plus, Star, ThumbsDown, ThumbsUp } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import { MixIcon } from "@/components/canvas/mix-icon";
import { frameAround } from "@/lib/canvas/groups";
import { NODE_HEIGHT, NODE_WIDTH } from "@/lib/canvas/layout";
import { curve, parentPath } from "@/lib/canvas/route";
import type { Camera, Pt } from "./film-engine";
import type { FilmName } from "./film-data";

const GLIDE = "cubic-bezier(0.22, 1, 0.36, 1)";

/** The dotted canvas, with the dots moving and scaling with the camera like the real board. */
export function FilmCanvas({ cam, children, className = "" }: { cam: Camera; children: ReactNode; className?: string }) {
  const dot = 22 * cam.s;
  return (
    <div
      className={`canvas-dots absolute inset-0 overflow-hidden ${className}`}
      style={{ backgroundSize: `${dot}px ${dot}px`, backgroundPosition: `${cam.ox}px ${cam.oy}px`, transition: `background-size 650ms ${GLIDE}, background-position 650ms ${GLIDE}` }}
    >
      <div className="absolute left-0 top-0 origin-top-left" style={{ transform: `translate(${cam.ox}px, ${cam.oy}px) scale(${cam.s})`, transition: `transform 650ms ${GLIDE}` }}>
        {children}
      </div>
    </div>
  );
}

type CardProps = {
  name: FilmName;
  at?: Pt;
  kept?: boolean;
  selected?: boolean;
  dropTarget?: boolean;
  lifted?: boolean;
  hoverKeep?: boolean;
  /** Set to hatch the card in after this many milliseconds. */
  hatch?: number;
};

const iconButton = "grid size-8 place-items-center rounded-lg text-muted-foreground transition-colors";

/** A copy of the canvas name card: kind, name, one-line story, best domain and the three actions. */
export function FilmCard({ name, at, kept = false, selected = false, dropTarget = false, lifted = false, hoverKeep = false, hatch }: CardProps) {
  const ring = dropTarget ? "ring-4 ring-primary" : selected ? "ring-2 ring-primary" : kept ? "ring-2 ring-primary/40" : "";
  const place: CSSProperties = { width: NODE_WIDTH, height: NODE_HEIGHT };
  if (at) place.transform = `translate(${at.x}px, ${at.y}px)`;
  return (
    <div style={place} className={`absolute left-0 top-0 ${lifted ? "z-30" : "z-10"}`}>
      <div
        className={`flex h-full flex-col rounded-xl bg-card p-4 ${ring} ${hatch !== undefined ? "animate-hatch" : ""} ${lifted ? "shadow-lift" : "shadow-card"} transition-[box-shadow,transform] duration-200`}
        style={{
          ...(hatch !== undefined ? { animationDelay: `${hatch}ms` } : {}),
          transform: lifted ? "scale(1.03) rotate(2deg)" : dropTarget ? "scale(1.05)" : undefined,
        }}
      >
        <div className="flex items-center justify-between text-[11px] font-medium text-muted-foreground">
          <span>{dropTarget ? "Drop to mix" : name.kind}</span>
          {kept && <Star className="size-4 fill-primary text-primary animate-in zoom-in-50 duration-300" aria-label="Kept" />}
        </div>
        <p className="name-type mt-1 truncate pb-1 text-[26px]">{name.name}</p>
        <p className="line-clamp-2 text-[12.5px] leading-snug text-muted-foreground">{name.story}</p>
        <div className="mt-2 flex min-w-0">
          <span className="flex min-w-0 items-center gap-1.5 text-[11px]">
            <span className="flex min-w-0 items-center gap-1 rounded-md bg-accent px-1.5 py-0.5 font-medium text-accent-foreground">
              <Globe className="size-3 shrink-0" />
              <span className="truncate">{name.domain}</span>
            </span>
            <span className="shrink-0 text-muted-foreground/70">best of {name.checked}</span>
          </span>
        </div>
        <div className={`mt-auto flex items-center gap-0.5 ${hoverKeep ? "opacity-100" : "opacity-70"} transition-opacity`}>
          <span className={`${iconButton} ${kept ? "text-primary" : ""} ${hoverKeep ? "bg-secondary text-foreground" : ""}`}>
            <ThumbsUp className="size-4" />
          </span>
          <span className={iconButton}>
            <ThumbsDown className="size-4" />
          </span>
          <span className={`${iconButton} ml-auto`}>
            <MixIcon />
          </span>
        </div>
      </div>
    </div>
  );
}

/** The dashed placeholder a new name grows out of. */
export function FilmGhost({ at, delay = 0 }: { at: Pt; delay?: number }) {
  return (
    <div
      style={{ transform: `translate(${at.x}px, ${at.y}px)`, width: NODE_WIDTH, height: NODE_HEIGHT, animationDelay: `${delay}ms` }}
      className="absolute left-0 top-0 grid place-items-center rounded-xl border-2 border-dashed border-primary/40 bg-accent/60 animate-in fade-in fill-mode-both duration-300"
    >
      <span className="flex items-center gap-2 text-sm font-medium text-accent-foreground">
        <span className="size-2 animate-ping rounded-full bg-primary" />
        Hatching
      </span>
    </div>
  );
}

/** The soft box and label around one batch, as the canvas draws rounds. */
export function FilmFrame({ label, cards, show = true }: { label: string; cards: Pt[]; show?: boolean }) {
  const frame = frameAround(label, cards);
  if (!frame) return null;
  return (
    <div
      className={`absolute rounded-2xl bg-foreground/[0.035] transition-opacity duration-500 ${show ? "opacity-100" : "opacity-0"}`}
      style={{ left: frame.x, top: frame.y, width: frame.width, height: frame.height }}
    >
      <span className="absolute left-3.5 top-1.5 whitespace-nowrap text-[11px] font-semibold text-muted-foreground">{frame.label}</span>
    </div>
  );
}

const JOIN_ABOVE_CHILDREN = 56;

/** Both parents meet at the × and fan out to their children, drawn in like the real lineage lines. */
export function FilmFamily({ parents, offspring, cards, highlighted }: { parents: Pt[]; offspring: Pt[]; cards: Pt[]; highlighted: boolean }) {
  const top = Math.min(...offspring.map((child) => child.y));
  const xs = offspring.map((child) => child.x + NODE_WIDTH / 2);
  const join = { x: (Math.min(...xs) + Math.max(...xs)) / 2, y: top - JOIN_ABOVE_CHILDREN };
  const stroke = highlighted ? "hsl(var(--foreground))" : "hsl(240 5% 72%)";
  const width = highlighted ? 2.5 : 1.75;
  const lines = [
    ...parents.map((parent) => ({ d: parentPath(parent, join, cards.filter((card) => card !== parent)), parent: true })),
    ...offspring.map((child) => ({ d: curve(join, { x: child.x + NODE_WIDTH / 2, y: child.y }), parent: false })),
  ];
  return (
    <svg className="pointer-events-none absolute left-0 top-0 overflow-visible" width="1" height="1" aria-hidden>
      {lines.map((line, i) => (
        <path
          key={i}
          d={line.d}
          fill="none"
          stroke={stroke}
          strokeWidth={width}
          strokeLinecap="round"
          pathLength={1}
          className="animate-draw"
          style={{ opacity: line.parent && !highlighted ? 0 : 1, transition: "opacity 400ms ease, stroke 300ms ease", animationDelay: `${line.parent ? 0 : 160}ms` }}
        />
      ))}
      <circle cx={join.x} cy={join.y} r={11} fill="hsl(var(--card))" stroke={stroke} strokeWidth={width} style={{ transition: "stroke 300ms ease" }} />
      <text x={join.x} y={join.y + 4} textAnchor="middle" fontSize="12" fontWeight="600" fill={highlighted ? "hsl(var(--foreground))" : "hsl(240 5% 44%)"}>
        ×
      </text>
    </svg>
  );
}

const tool = "grid size-9 place-items-center rounded-lg";

/** The floating toolbar pill at the bottom of the canvas. */
export function FilmToolbar({ zoom, canRate = false, center }: { zoom: number; canRate?: boolean; center: number }) {
  return (
    <div className="absolute bottom-5 z-40 -translate-x-1/2" style={{ left: center, transition: `left 650ms ${GLIDE}` }}>
      <div className="flex items-center gap-1 rounded-2xl bg-card p-1.5 shadow-float">
        <span className={`${tool} bg-accent text-accent-foreground`}>
          <MousePointer2 className="size-[18px]" />
        </span>
        <span className={tool}>
          <MixIcon className="size-[18px]" />
        </span>
        <span className="mx-1 h-6 w-px bg-border" />
        <span className={`${tool} transition-opacity ${canRate ? "" : "opacity-35"}`}>
          <ThumbsUp className="size-[18px]" />
        </span>
        <span className={`${tool} transition-opacity ${canRate ? "" : "opacity-35"}`}>
          <ThumbsDown className="size-[18px]" />
        </span>
        <span className="mx-1 h-6 w-px bg-border" />
        <span className={tool}>
          <Minus className="size-4" />
        </span>
        <span className="w-11 text-center text-xs font-medium tabular-nums text-muted-foreground">{Math.round(zoom * 100)}%</span>
        <span className={tool}>
          <Plus className="size-4" />
        </span>
        <span className={tool}>
          <Maximize className="size-4" />
        </span>
      </div>
    </div>
  );
}
