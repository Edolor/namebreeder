export type WikiSummary = { type: string; title: string; thumbnail?: { source: string } };

const COMMONS_FILE = /\/wikipedia\/commons\/(?:thumb\/)?[0-9a-f]\/[0-9a-f]{2}\/([^/]+)/;

function bareTitle(title: string): string {
  return title.replace(/\(.*?\)/g, "").trim().toLowerCase();
}

/**
 * A picture for the word, only when the page is about that word and the image is on Commons.
 * Images stored under /wikipedia/en/ can be non-free, so they are never reused.
 */
export function pickPicture(summary: WikiSummary, name: string): { thumb: string; fileName: string } | null {
  if (summary.type !== "standard" || !summary.thumbnail) return null;
  if (bareTitle(summary.title) !== bareTitle(name)) return null;
  const match = summary.thumbnail.source.match(COMMONS_FILE);
  if (!match) return null;
  return { thumb: summary.thumbnail.source, fileName: decodeURIComponent(match[1]) };
}
