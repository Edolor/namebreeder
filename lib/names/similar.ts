const MIN_LENGTH_FOR_ONE_EDIT = 5;

/** True when two names would read as the same name: equal, or one edit apart once both are long enough. */
export function isTooSimilar(a: string, b: string): boolean {
  const first = normalise(a);
  const second = normalise(b);
  if (first === second) return true;
  if (first.length < MIN_LENGTH_FOR_ONE_EDIT || second.length < MIN_LENGTH_FOR_ONE_EDIT) return false;
  return isOneEditApart(first, second);
}

function normalise(name: string): string {
  return name.toLowerCase().replace(/[^\p{L}]/gu, "");
}

function isOneEditApart(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 1) return false;
  const [shorter, longer] = a.length <= b.length ? [a, b] : [b, a];
  let i = 0;
  while (i < shorter.length && shorter[i] === longer[i]) i += 1;
  const restOfLonger = longer.slice(i + 1);
  const restOfShorter = shorter.length === longer.length ? shorter.slice(i + 1) : shorter.slice(i);
  return restOfShorter === restOfLonger;
}
