import { NODE_WIDTH, type Point } from "@/lib/canvas/layout";
import { curve, parentPath } from "@/lib/canvas/route";

export type Family = { id: string; parents: Point[]; children: Point[]; highlighted: boolean };

const JOIN_ABOVE_CHILDREN = 56;

/**
 * Each batch drawn as a family: both parents meet at one point, which fans out to the children.
 * The fan is always shown; the long lines up to the parents only for the family in focus, since
 * the round label already names the parents and a board full of long lines is hard to read.
 */
export function LineageLines({ families, cards }: { families: Family[]; cards: Point[] }) {
  return (
    // Drawn behind the cards; parent lines step into the gaps between cards instead of crossing them.
    <svg className="pointer-events-none absolute left-0 top-0 overflow-visible" width="1" height="1" aria-hidden>
      {families.map((family) => {
        const top = Math.min(...family.children.map((child) => child.y));
        const xs = family.children.map((child) => child.x + NODE_WIDTH / 2);
        const join = { x: (Math.min(...xs) + Math.max(...xs)) / 2, y: top - JOIN_ABOVE_CHILDREN };
        const stroke = family.highlighted ? "hsl(var(--foreground))" : "hsl(240 5% 72%)";
        const width = family.highlighted ? 2.5 : 1.75;
        return (
          <g key={family.id} className="transition-[stroke] duration-200">
            {[
              ...(family.highlighted ? family.parents.map((parent) => parentPath(parent, join, cards.filter((card) => card !== parent))) : []),
              ...family.children.map((child) => curve(join, { x: child.x + NODE_WIDTH / 2, y: child.y })),
            ].map((d, i) => (
              <path key={i} d={d} fill="none" stroke={stroke} strokeWidth={width} strokeLinecap="round" pathLength={1} className="animate-draw glide-shape" />
            ))}
            <circle className="glide-shape" cx={join.x} cy={join.y} r={11} fill="hsl(var(--card))" stroke={stroke} strokeWidth={width} />
            <text x={join.x} y={join.y + 4} textAnchor="middle" fontSize="12" fontWeight="600" fill={family.highlighted ? "hsl(var(--foreground))" : "hsl(240 5% 44%)"}>
              ×
            </text>
          </g>
        );
      })}
    </svg>
  );
}
