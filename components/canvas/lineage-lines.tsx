import { NODE_HEIGHT, NODE_WIDTH, type Point } from "@/lib/canvas/layout";

export type Family = { id: string; parents: Point[]; children: Point[]; highlighted: boolean };

const JOIN_ABOVE_CHILDREN = 56;

const curve = (from: Point, to: Point) => {
  const bend = Math.max(24, (to.y - from.y) / 2);
  return `M ${from.x} ${from.y} C ${from.x} ${from.y + bend}, ${to.x} ${to.y - bend}, ${to.x} ${to.y}`;
};

/** Each batch drawn as a family: both parents meet at one point, which fans out to the children. */
export function LineageLines({ families }: { families: Family[] }) {
  return (
    <svg className="pointer-events-none absolute left-0 top-0 overflow-visible" width="1" height="1" aria-hidden>
      {families.map((family) => {
        const top = Math.min(...family.children.map((child) => child.y));
        const xs = family.children.map((child) => child.x + NODE_WIDTH / 2);
        const join = { x: (Math.min(...xs) + Math.max(...xs)) / 2, y: top - JOIN_ABOVE_CHILDREN };
        const stroke = family.highlighted ? "hsl(246 96% 68%)" : "hsl(246 60% 80%)";
        const width = family.highlighted ? 2.5 : 1.75;
        return (
          <g key={family.id} className="transition-[stroke] duration-200">
            {family.parents.map((parent, i) => (
              <path key={`p${i}`} d={curve({ x: parent.x + NODE_WIDTH / 2, y: parent.y + NODE_HEIGHT }, join)} fill="none" stroke={stroke} strokeWidth={width} className="animate-draw" />
            ))}
            {family.children.map((child, i) => (
              <path key={`c${i}`} d={curve(join, { x: child.x + NODE_WIDTH / 2, y: child.y })} fill="none" stroke={stroke} strokeWidth={width} className="animate-draw" />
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
