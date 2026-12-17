import { NODE_WIDTH, type Point } from "@/lib/canvas/layout";
import { curve, parentPath } from "@/lib/canvas/route";

export type Family = { id: string; parents: Point[]; children: Point[]; highlighted: boolean };

const JOIN_ABOVE_CHILDREN = 56;

/** Each batch drawn as a family: both parents meet at one point, which fans out to the children. */
export function LineageLines({ families, cards }: { families: Family[]; cards: Point[] }) {
  return (
    // Drawn above the cards with a halo in the card colour, so a line crossing a card reads as a bridge, not a cut.
    <svg className="pointer-events-none absolute left-0 top-0 z-20 overflow-visible" width="1" height="1" aria-hidden>
      {families.map((family) => {
        const top = Math.min(...family.children.map((child) => child.y));
        const xs = family.children.map((child) => child.x + NODE_WIDTH / 2);
        const join = { x: (Math.min(...xs) + Math.max(...xs)) / 2, y: top - JOIN_ABOVE_CHILDREN };
        const stroke = family.highlighted ? "hsl(246 96% 68%)" : "hsl(246 60% 80%)";
        const width = family.highlighted ? 2.5 : 1.75;
        return (
          <g key={family.id} className="transition-[stroke] duration-200">
            {[
              ...family.parents.map((parent) => parentPath(parent, join, cards.filter((card) => card !== parent))),
              ...family.children.map((child) => curve(join, { x: child.x + NODE_WIDTH / 2, y: child.y })),
            ].map((d, i) => (
              <g key={i}>
                <path d={d} fill="none" stroke="hsl(var(--card))" strokeWidth={width + 5} strokeLinecap="round" />
                <path d={d} fill="none" stroke={stroke} strokeWidth={width} strokeLinecap="round" pathLength={1} className="animate-draw" />
              </g>
            ))}
            <circle cx={join.x} cy={join.y} r={11} fill="hsl(var(--card))" stroke={stroke} strokeWidth={width} />
            <text x={join.x} y={join.y + 4} textAnchor="middle" fontSize="12" fontWeight="600" fill={family.highlighted ? "hsl(246 96% 68%)" : "hsl(240 5% 44%)"}>
              ×
            </text>
          </g>
        );
      })}
    </svg>
  );
}
