type Env = Record<string, string | undefined>;

/** The public address of the site. The production domain wins, so share images and canonical links stay stable. */
export function siteUrl(env: Env = process.env): string {
  const host = env.VERCEL_PROJECT_PRODUCTION_URL || env.VERCEL_URL;
  return host ? `https://${host}` : "http://localhost:3000";
}

export const SITE = {
  name: "Namebreeder",
  title: "Namebreeder: breed names like ideas, not lists",
  description:
    "Find a name for your startup, product or side project. Describe it in one line, cross the names you like, and every card shows a free domain and the word's real history.",
  author: "Aghoghomena Akasukpe",
} as const;
