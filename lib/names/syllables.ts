/** Estimates English syllables; good enough to enforce a "short name" rule, not a dictionary. */
export function countSyllables(name: string): number {
  return name
    .toLowerCase()
    .split(/[\s-]+/)
    .filter(Boolean)
    .reduce((total, word) => total + countWordSyllables(word), 0);
}

function countWordSyllables(word: string): number {
  const letters = word.replace(/[^a-z]/g, "");
  let count = letters.match(/[aeiouy]+/g)?.length ?? 0;
  // A silent final e ("shore") adds no syllable, but "-ble" and "-tle" do.
  if (/[^aeiouy]e$/.test(letters) && !/[^aeiouy]le$/.test(letters)) count -= 1;
  return Math.max(1, count);
}
