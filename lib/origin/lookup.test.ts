import { describe, expect, it, vi } from "vitest";
import { lookupOrigin } from "./lookup";

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });
const page = "== English ==\n\n=== Etymology ===\nFrom Latin Canariae Insulae (\"Islands of Dogs\").\n";

function fakeFetch(wiktionary: Response | Error, summary: Response = json({}, 404)) {
  return vi.fn(async (url: string) => {
    if (url.includes("wiktionary")) {
      if (wiktionary instanceof Error) throw wiktionary;
      return wiktionary;
    }
    return summary;
  });
}

describe("lookupOrigin", () => {
  it("says a two-word name has no recorded history, without asking anyone", async () => {
    const fetchFn = fakeFetch(json({}));
    expect(await lookupOrigin("Dutch Courage", "x", fetchFn)).toEqual({ ok: true, origin: { found: false } });
    expect(fetchFn).not.toHaveBeenCalled();
  });

  it("keeps a summary only when its quote is in the source", async () => {
    const generateFn = vi.fn().mockResolvedValue({ ok: true, data: { plain: "Canaries are named after islands named after dogs.", quote: "Islands of Dogs" } });
    const result = await lookupOrigin("Canary", "x", fakeFetch(json({ query: { pages: [{ extract: page }] } })), generateFn);
    expect(result.ok && result.origin.found && result.origin.plain).toBe("Canaries are named after islands named after dogs.");
  });

  it("drops a summary whose quote was made up and shows the source alone", async () => {
    const generateFn = vi.fn().mockResolvedValue({ ok: true, data: { plain: "Named after yellow birds.", quote: "named for its yellow colour" } });
    const result = await lookupOrigin("Canary", "x", fakeFetch(json({ query: { pages: [{ extract: page }] } })), generateFn);
    expect(result.ok && result.origin.found && [result.origin.plain, result.origin.source]).toEqual([null, page.split("\n")[3]]);
  });

  it("reports a rate limit as a temporary failure", async () => {
    expect(await lookupOrigin("Canary", "x", fakeFetch(json({}, 429)))).toEqual({ ok: false });
  });

  it("reports a timeout as a temporary failure", async () => {
    expect(await lookupOrigin("Canary", "x", fakeFetch(new Error("timeout")))).toEqual({ ok: false });
  });
});
