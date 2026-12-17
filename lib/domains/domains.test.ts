import { describe, expect, it, vi } from "vitest";
import { bestDomain, checkDomain, domainCandidates, registryUrl } from "./domains";

describe("domainCandidates", () => {
  it("turns a name into clean, typeable domains", () => {
    expect(domainCandidates("Curl Up")).toEqual([
      "curlup.com",
      "curlup.app",
      "curlup.dev",
      "curlup.io",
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

describe("bestDomain", () => {
  it("returns the first clean spelling that looks free and every spelling checked on the way", async () => {
    const fetchFn = vi.fn(async (url: string) => new Response(null, { status: url.includes("ember.com") || url.includes("ember.app") ? 200 : 404 }));
    expect(await bestDomain("Ember", fetchFn)).toEqual({
      best: "ember.dev",
      checked: [
        { domain: "ember.com", state: "taken" },
        { domain: "ember.app", state: "taken" },
        { domain: "ember.dev", state: "free" },
      ],
    });
    expect(fetchFn).toHaveBeenCalledTimes(3);
  });

  it("returns null when nothing checked looks free", async () => {
    const fetchFn = vi.fn().mockResolvedValue(new Response(null, { status: 200 }));
    expect((await bestDomain("Halt", fetchFn)).best).toBeNull();
  });
});

describe(".io through DNS", () => {
  const dns = (status: number) => async () => new Response(JSON.stringify({ Status: status }), { status: 200 });

  it("asks DNS, since the .io registry offers no lookup service", async () => {
    let asked = "";
    await checkDomain("ember.io", async (url) => {
      asked = url;
      return new Response(JSON.stringify({ Status: 3 }));
    });
    expect(asked).toBe("https://dns.google/resolve?name=ember.io&type=NS");
  });

  it("reads 'no such name' as free and an existing name as taken", async () => {
    expect(await checkDomain("ember.io", dns(3))).toBe("free");
    expect(await checkDomain("ember.io", dns(0))).toBe("taken");
  });

  it("treats a DNS failure as unknown, never as free", async () => {
    expect(await checkDomain("ember.io", dns(2))).toBe("unknown");
    expect(await checkDomain("ember.io", async () => new Response("", { status: 500 }))).toBe("unknown");
  });

  it("offers the .io spelling after the main endings", () => {
    expect(domainCandidates("Ember").slice(0, 5)).toEqual(["ember.com", "ember.app", "ember.dev", "ember.io", "ember.net"]);
  });
});
