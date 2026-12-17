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
    <aside className="flex flex-col gap-6 rounded border border-foreground bg-card p-5">
      {children}
      <h2 className="name-type text-3xl">Your taste</h2>
      {stats.length === 0 ? (
        <p className="text-muted-foreground">Star or kill a few names and your taste will show up here.</p>
      ) : (
        GROUPS.map(({ verdict, heading }) => {
          const group = stats.filter((stat) => stat.verdict === verdict);
          if (group.length === 0) return null;
          return (
            <section key={verdict}>
              <h3 className="text-sm font-semibold text-muted-foreground">{heading}</h3>
              <ul className="mt-2 flex flex-col gap-1">
                {group.map((stat) => (
                  <li key={stat.trait}>
                    <span className="font-semibold">{traitLabel(stat.trait)}</span>: kept {stat.kept} of {stat.kept + stat.killed}
                  </li>
                ))}
              </ul>
            </section>
          );
        })
      )}
    </aside>
  );
}
