import { generate } from "@/lib/ai/client";
import { ORIGIN_INSTRUCTIONS } from "@/lib/ai/prompts";
import { OriginSchema } from "@/lib/ai/schemas";
import type { Origin, Picture } from "@/lib/types";
import { isGrounded } from "./ground";
import { pickPicture, type WikiSummary } from "./wikipedia";
import { extractEtymology } from "./wiktionary";

const TIMEOUT_MS = 5_000;
const ONE_DAY_SECONDS = 86_400;

type Fetch = (url: string, init: RequestInit & { next?: { revalidate: number } }) => Promise<Response>;
export type Lookup = { ok: true; origin: Origin } | { ok: false };

class Unavailable extends Error {}

/** Looks a word up on Wiktionary and Wikipedia. `ok: false` means try later; nothing should be saved. */
export async function lookupOrigin(name: string, siteUrl: string, fetchFn: Fetch = fetch, generateFn = generate): Promise<Lookup> {
  if (name.trim().includes(" ")) return { ok: true, origin: { found: false } };
  const word = name.trim().toLowerCase();
  const get = async (url: string) => {
    const response = await fetchFn(url, {
      headers: { "User-Agent": `Namebreeder/1.0 (${siteUrl})` },
      signal: AbortSignal.timeout(TIMEOUT_MS),
      next: { revalidate: ONE_DAY_SECONDS },
    }).catch(() => {
      throw new Unavailable();
    });
    if (response.status === 429 || response.status >= 500) throw new Unavailable();
    return response.ok ? response.json() : null;
  };

  try {
    const [dictionary, summary] = await Promise.all([
      get(`https://en.wiktionary.org/w/api.php?action=query&prop=extracts&explaintext=1&redirects=1&format=json&formatversion=2&titles=${encodeURIComponent(word)}`),
      get(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(name.trim())}`),
    ]);
    const source = extractEtymology(dictionary?.query?.pages?.[0]?.extract ?? "");
    if (!source) return { ok: true, origin: { found: false } };

    const found = summary ? pickPicture(summary as WikiSummary, name) : null;
    const [picture, explained] = await Promise.all([
      found ? describePicture(found, get).catch(() => null) : null,
      generateFn({ schema: OriginSchema, name: "origin", instructions: ORIGIN_INSTRUCTIONS, input: source }),
    ]);
    const grounded = explained.ok && explained.data.plain && explained.data.quote && isGrounded(explained.data.quote, source);
    return {
      ok: true,
      origin: {
        found: true,
        plain: grounded && explained.ok ? explained.data.plain : null,
        source,
        wiktionaryUrl: `https://en.wiktionary.org/wiki/${encodeURIComponent(word)}#English`,
        picture,
      },
    };
  } catch (error) {
    if (error instanceof Unavailable) return { ok: false };
    throw error;
  }
}

async function describePicture(found: { thumb: string; fileName: string }, get: (url: string) => Promise<unknown>): Promise<Picture | null> {
  const data = (await get(
    `https://en.wikipedia.org/w/api.php?action=query&prop=imageinfo&iiprop=extmetadata|url&iiextmetadatafilter=LicenseShortName|Artist|LicenseUrl&format=json&formatversion=2&titles=File:${encodeURIComponent(found.fileName)}`,
  )) as { query?: { pages?: { imageinfo?: { descriptionurl: string; extmetadata: Record<string, { value: string }> }[] }[] } } | null;
  const info = data?.query?.pages?.[0]?.imageinfo?.[0];
  if (!info) return null;
  const meta = info.extmetadata;
  return {
    url: found.thumb,
    // Commons returns the artist as HTML; only the plain name is shown.
    author: (meta.Artist?.value ?? "Unknown").replace(/<[^>]*>/g, "").trim() || "Unknown",
    licence: meta.LicenseShortName?.value ?? "See source",
    licenceUrl: meta.LicenseUrl?.value ?? null,
    pageUrl: info.descriptionurl,
  };
}
