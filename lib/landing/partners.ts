import { landingOffspring } from "./pairs";
import { LANDING_PARENTS, pairKey } from "./parents";

const STARTERS = LANDING_PARENTS.map((parent) => parent.name);
const STARTER_PAIRS = STARTERS.flatMap((x, i) => STARTERS.slice(i + 1).map((y): [string, string] => [x, y]));

/** True when two landing names have offspring to hatch. */
export function canMix(a: string, b: string): boolean {
  return a !== b && landingOffspring(a, b) !== null;
}

/** Names that mix with `name`, with pairs not in `tried` first. */
export function landingPartners(name: string, tried: string[] = []): string[] {
  const partners = STARTERS.filter((other) => canMix(name, other));
  return [...partners.filter((other) => !tried.includes(pairKey(name, other))), ...partners.filter((other) => tried.includes(pairKey(name, other)))];
}

/** A friendly next step when two names do not mix here. */
export function tryInstead(a: string, b: string, tried: string[]): string {
  const starter = [a, b].find((name) => landingPartners(name).length > 0);
  if (starter) {
    const other = starter === a ? b : a;
    const [first, second] = landingPartners(starter, tried).filter((name) => name !== other);
    const options = second ? `${first} or ${second}` : first;
    return `Try ${starter} with ${options}. Sign up to breed ${other} with any name live.`;
  }
  const pairs = STARTER_PAIRS.filter(([x, y]) => canMix(x, y));
  const [x, y] = pairs.find(([p, q]) => !tried.includes(pairKey(p, q))) ?? pairs[0];
  return `Try two starting names, like ${x} and ${y}. Sign up to breed ${a} and ${b} live.`;
}

/** A pair not mixed yet, starting from the names just used. */
export function nextPair(a: string, b: string, tried: string[]): string {
  for (const name of [a, b]) {
    const fresh = landingPartners(name, tried).find((other) => !tried.includes(pairKey(name, other)));
    if (fresh) return `Try ${name} with ${fresh}.`;
  }
  const open = STARTER_PAIRS.find(([x, y]) => canMix(x, y) && !tried.includes(pairKey(x, y)));
  return open ? `Try ${open[0]} with ${open[1]}.` : "Sign up to breed any two names live.";
}
