const FALLBACK = "Something went wrong. Try again in a moment.";

// Matched on Supabase's message text, lowercased; the first rule that fits wins.
const RULES: { match: RegExp; message: string }[] = [
  { match: /invalid login credentials/, message: "That email and password don't match. Check both and try again." },
  { match: /already registered|already exists/, message: "There's already an account with this email. Log in instead." },
  { match: /password.*(at least|characters|weak)/, message: "Use a password of at least 6 characters." },
  { match: /email.*(invalid|validate)|invalid.*email/, message: "That doesn't look like an email address. Check it for typos." },
  { match: /rate limit|too many/, message: "Too many tries in a short time. Wait a minute, then try again." },
  { match: /failed to fetch|network|load failed/, message: "We couldn't reach the server. Check your connection and try again." },
  // Setup problems are ours to fix; the person only needs to know it isn't them.
  { match: /api key|jwt|not configured/, message: "Sign-in isn't working on our side right now. Try again in a few minutes." },
];

/** A plain sentence for a sign-in or sign-up error, saying what to do next. */
export function friendlyAuthError(raw: string | undefined): string {
  const text = (raw ?? "").toLowerCase();
  return RULES.find((rule) => rule.match.test(text))?.message ?? FALLBACK;
}
