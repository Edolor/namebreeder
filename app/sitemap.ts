import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

// Only public pages; projects are private to each account.
export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  return [
    { url: base, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/auth/sign-up`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${base}/auth/login`, changeFrequency: "monthly", priority: 0.4 },
  ];
}
