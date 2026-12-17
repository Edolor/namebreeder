import { describe, expect, it } from "vitest";
import { siteUrl } from "./site";

describe("siteUrl", () => {
  it("uses the stable production domain, so shared links never point at one deployment", () => {
    expect(siteUrl({ VERCEL_PROJECT_PRODUCTION_URL: "namebreeder.vercel.app", VERCEL_URL: "namebreeder-a1b2.vercel.app" })).toBe("https://namebreeder.vercel.app");
  });

  it("falls back to the deployment address, then to localhost", () => {
    expect(siteUrl({ VERCEL_URL: "namebreeder-a1b2.vercel.app" })).toBe("https://namebreeder-a1b2.vercel.app");
    expect(siteUrl({})).toBe("http://localhost:3000");
  });
});
