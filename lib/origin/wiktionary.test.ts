import { describe, expect, it } from "vitest";
import { extractEtymology } from "./wiktionary";

describe("extractEtymology", () => {
  it("takes the first English etymology and stops at the next heading", () => {
    const page = [
      "== English ==", "", "=== Pronunciation ===", "IPA: /x/", "",
      "=== Etymology 1 ===", "From A.", "", "==== Noun ====", "a thing", "",
      "== French ==", "", "=== Etymology ===", "From B.",
    ].join("\n");
    expect(extractEtymology(page)).toBe("From A.");
  });

  it("returns nothing for a page with no English section", () => {
    expect(extractEtymology("== French ==\n\n=== Etymology ===\nFrom B.")).toBeNull();
  });

  it("never borrows another language's etymology", () => {
    const page = "== English ==\n\n=== Noun ===\na thing\n\n== French ==\n\n=== Etymology ===\nFrom B.";
    expect(extractEtymology(page)).toBeNull();
  });

  it("cuts long etymologies", () => {
    const page = `== English ==\n\n=== Etymology ===\n${"word ".repeat(200)}`;
    expect(extractEtymology(page)?.length).toBeLessThanOrEqual(600);
  });
});
