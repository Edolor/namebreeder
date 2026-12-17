import { describe, expect, it, vi } from "vitest";
import { checkDomain, domainCandidates, registryUrl } from "./domains";

describe("domainCandidates", () => {
  it("turns a name into clean, typeable domains", () => {
    expect(domainCandidates("Curl Up")).toEqual([
      "curlup.com",
      "curlup.app",
      "curlup.dev",
      "curlup.net",
      "getcurlup.com",
      "trycurlup.com",
      "usecurlup.com",
      "curlupco.com",
      "curluphq.com",
    ]);
  });

  it("drops accents and punctuation", () => {
    expect(domainCandidates("Café O'Hara")[0]).toBe("cafeohara.com");
  });

  it("returns nothing for a name with no letters left", () => {
    expect(domainCandidates("!!!")).toEqual([]);
  });
});

describe("registryUrl", () => {
  it("asks each registry directly", () => {
    expect(registryUrl("ember.com")).toBe("https://rdap.verisign.com/com/v1/domain/ember.com");
    expect(registryUrl("ember.app")).toBe("https://pubapi.registry.google/rdap/domain/ember.app");
  });

  it("refuses endings whose registry it cannot ask reliably", () => {
    expect(registryUrl("ember.io")).toBeNull();
  });
});

describe("checkDomain", () => {
  const answer = (status: number) => vi.fn().mockResolvedValue(new Response(null, { status }));

  it("reads a registered domain as taken", async () => {
    expect(await checkDomain("ember.com", answer(200))).toBe("taken");
  });

  it("reads an unknown domain as free", async () => {
    expect(await checkDomain("zqxw.com", answer(404))).toBe("free");
  });

  it("says unknown when the registry is busy or down, never free", async () => {
    expect(await checkDomain("ember.com", answer(429))).toBe("unknown");
    expect(await checkDomain("ember.com", vi.fn().mockRejectedValue(new Error("offline")))).toBe("unknown");
  });
});
