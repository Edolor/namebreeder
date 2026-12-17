import { describe, expect, it } from "vitest";
import { pickPicture, type WikiSummary } from "./wikipedia";

const summary = (overrides: Partial<WikiSummary>): WikiSummary => ({
  type: "standard",
  title: "Harbor",
  thumbnail: { source: "https://upload.wikimedia.org/wikipedia/commons/thumb/a/ab/Harbor.jpg/320px-Harbor.jpg" },
  ...overrides,
});

describe("pickPicture", () => {
  it("returns a free image from a page about the word", () => {
    expect(pickPicture(summary({}), "Harbor")).toEqual({
      thumb: "https://upload.wikimedia.org/wikipedia/commons/thumb/a/ab/Harbor.jpg/320px-Harbor.jpg",
      fileName: "Harbor.jpg",
    });
  });
  it("ignores a page that is about something else", () => {
    expect(pickPicture(summary({ title: "List of ship directions" }), "Ashore")).toBeNull();
  });
  it("ignores images that may not be free to reuse", () => {
    expect(pickPicture(summary({ thumbnail: { source: "https://upload.wikimedia.org/wikipedia/en/a/ab/Logo.png" } }), "Harbor")).toBeNull();
  });
  it("returns nothing without a thumbnail", () => {
    expect(pickPicture(summary({ thumbnail: undefined }), "Harbor")).toBeNull();
  });
  it("matches titles regardless of case and brackets", () => {
    expect(pickPicture(summary({ title: "Canary (bird)" }), "canary")).not.toBeNull();
  });
});
