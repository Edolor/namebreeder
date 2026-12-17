import { writeFileSync } from "node:fs";
import { breed } from "@/lib/ai/breed";
import type { Candidate } from "@/lib/types";

const PARENTS: Candidate[] = [
  { name: "Juniper", story: "A hardy evergreen with berries.", slot: "seed", traits: ["domain:nature", "feel:calm", "form:real"] },
  { name: "Ember", story: "The glow that outlasts the flame.", slot: "seed", traits: ["domain:light", "feel:warm", "form:real"] },
  { name: "Harbor", story: "A safe place to arrive.", slot: "seed", traits: ["domain:place", "feel:calm", "form:real"] },
  { name: "Pixel", story: "The smallest piece of a picture.", slot: "seed", traits: ["domain:object", "feel:playful", "form:real"] },
];
const BRIEF = "A small independent business that wants a memorable name";

function pairsOf(parents: Candidate[]): [Candidate, Candidate][] {
  return parents.flatMap((first, i) =>
    parents.slice(i + 1).map((second) => [first, second].sort((a, b) => a.name.localeCompare(b.name)) as [Candidate, Candidate]),
  );
}

async function main() {
  const bred = await Promise.all(
    pairsOf(PARENTS).map(async ([parentA, parentB]) => ({
      key: `${parentA.name}+${parentB.name}`,
      result: await breed({
        brief: BRIEF, parentA, parentB, taste: [], rules: [], kept: [], killed: [], rejected: [],
        existing: PARENTS.map((p) => p.name),
      }),
    })),
  );

  const results: Record<string, Candidate[]> = {};
  for (const { key, result } of bred) {
    if (!result.ok) {
      process.stdout.write(`${key}: ${result.message}\n`);
      continue;
    }
    results[key] = result.names;
    process.stdout.write(`\n${key}\n`);
    for (const name of result.names) process.stdout.write(`  ${name.name.padEnd(16)} ${name.slot.padEnd(9)} ${name.story}\n`);
  }

  if (process.argv.includes("--write")) {
    writeFileSync("lib/landing/pairs.json", JSON.stringify(results, null, 2) + "\n");
    process.stdout.write("\nSaved lib/landing/pairs.json\n");
  }
}

main();
