import { computeTaste, type TraitStat } from "@/lib/taste/taste";
import { traitLabel } from "@/lib/taste/labels";
import type { NameRow } from "@/lib/types";

const GROUPS: { verdict: TraitStat["verdict"]; heading: string }[] = [
  { verdict: "likes", heading: "You keep" },
  { verdict: "dislikes", heading: "You drop" },
  { verdict: "mixed", heading: "Undecided" },
  { verdict: "early", heading: "Too early to say" },
];

export function TastePanel({ names, children }: { names: NameRow[]; children?: React.ReactNode }) {
  const stats = computeTaste(names);
  return (
    <div className="flex flex-col gap-6">
      {children}
      <h2 className="name-type text-xl">Your taste</h2>
      {stats.length === 0 ? (
        <p className="text-sm text-muted-foreground">Keep or pass on a few names. What you like starts showing here, and every new batch leans toward it.</p>
      ) : (
        GROUPS.map(({ verdict, heading }) => {
          const group = stats.filter((stat) => stat.verdict === verdict);
          if (group.length === 0) return null;
          return (
            <section key={verdict}>
              <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{heading}</h3>
              <ul className="mt-3 flex flex-col gap-3">
                {group.map((stat) => (
                  <li key={stat.trait} className="flex flex-col gap-1 text-sm">
                    <span className="flex justify-between">
                      <span className="font-medium">{traitLabel(stat.trait)}</span>
                      <span className="tabular-nums text-muted-foreground">
                        kept {stat.kept} of {stat.kept + stat.killed}
                      </span>
                    </span>
                    <span className="h-1.5 overflow-hidden rounded-full bg-secondary">
                      <span className="block h-full rounded-full bg-primary" style={{ width: `${(stat.kept / (stat.kept + stat.killed)) * 100}%` }} />
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          );
        })
      )}
    </div>
  );
}
