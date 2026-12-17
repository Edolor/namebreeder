const MAX_LENGTH = 600;

/**
 * The first English etymology on a Wiktionary page, or null.
 * The page holds every language, and only the English section counts: a French or Latin
 * history under an English name would be a confident falsehood.
 */
export function extractEtymology(page: string): string | null {
  const english = page.match(/^==\s*English\s*==\s*$/m);
  if (!english || english.index === undefined) return null;
  const afterEnglish = page.slice(english.index + english[0].length);
  const nextLanguage = afterEnglish.search(/^==[^=].*[^=]==\s*$/m);
  const section = nextLanguage === -1 ? afterEnglish : afterEnglish.slice(0, nextLanguage);

  const heading = section.match(/^===\s*Etymology(?:\s+\d+)?\s*===\s*$/m);
  if (!heading || heading.index === undefined) return null;
  const afterHeading = section.slice(heading.index + heading[0].length);
  const nextHeading = afterHeading.search(/^=/m);
  const text = (nextHeading === -1 ? afterHeading : afterHeading.slice(0, nextHeading)).trim();
  return text ? text.slice(0, MAX_LENGTH) : null;
}
