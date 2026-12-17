export type DomainState = "free" | "taken" | "unknown";
export type DomainResult = { domain: string; state: DomainState };
type Fetch = (url: string, init?: RequestInit) => Promise<Response>;

// Only registries that answer directly: a 404 from them reliably means "not registered".
// Endings like .co are left out because public lookups for them return 404 even for taken names.
const REGISTRIES: Record<string, (domain: string) => string> = {
  com: (domain) => `https://rdap.verisign.com/com/v1/domain/${domain}`,
  net: (domain) => `https://rdap.verisign.com/net/v1/domain/${domain}`,
  app: (domain) => `https://pubapi.registry.google/rdap/domain/${domain}`,
  dev: (domain) => `https://pubapi.registry.google/rdap/domain/${domain}`,
};

const LOOKUP_TIMEOUT_MS = 5000;

// .io has no lookup service, so it is checked in DNS: a registered .io name is listed in the zone.
// DNS status 3 means the name does not exist; 0 means it does; anything else is no answer.
const DNS_ENDINGS = new Set(["io"]);
const DNS_NO_SUCH_NAME = 3;
const DNS_OK = 0;

/** Clean, typeable domains for a name: the bare name on a few endings, then common prefixes and suffixes. */
export function domainCandidates(name: string): string[] {
  const slug = name
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
  if (!slug) return [];
  return [`${slug}.com`, `${slug}.app`, `${slug}.dev`, `${slug}.io`, `${slug}.net`, `get${slug}.com`, `try${slug}.com`, `use${slug}.com`, `${slug}co.com`, `${slug}hq.com`];
}

export function registryUrl(domain: string): string | null {
  const ending = domain.split(".").pop() ?? "";
  return REGISTRIES[ending]?.(domain) ?? null;
}

/** Asks the registry whether a domain is registered; anything but a clear answer is "unknown". */
export async function checkDomain(domain: string, fetchFn: Fetch = fetch): Promise<DomainState> {
  if (DNS_ENDINGS.has(domain.split(".").pop() ?? "")) return checkInDns(domain, fetchFn);
  const url = registryUrl(domain);
  if (!url) return "unknown";
  try {
    const response = await fetchFn(url, { signal: AbortSignal.timeout(LOOKUP_TIMEOUT_MS), headers: { Accept: "application/rdap+json" } });
    if (response.status === 404) return "free";
    if (response.ok) return "taken";
    return "unknown";
  } catch {
    return "unknown";
  }
}

async function checkInDns(domain: string, fetchFn: Fetch): Promise<DomainState> {
  try {
    const response = await fetchFn(`https://dns.google/resolve?name=${domain}&type=NS`, { signal: AbortSignal.timeout(LOOKUP_TIMEOUT_MS) });
    if (!response.ok) return "unknown";
    const { Status } = (await response.json()) as { Status?: number };
    if (Status === DNS_NO_SUCH_NAME) return "free";
    if (Status === DNS_OK) return "taken";
    return "unknown";
  } catch {
    return "unknown";
  }
}

export type BestDomain = { best: string | null; checked: DomainResult[] };

/** The first clean spelling that looks free, plus every spelling checked on the way. One at a time, so a short name costs few lookups. */
export async function bestDomain(name: string, fetchFn: Fetch = fetch): Promise<BestDomain> {
  const checked: DomainResult[] = [];
  for (const domain of domainCandidates(name)) {
    const state = await checkDomain(domain, fetchFn);
    checked.push({ domain, state });
    if (state === "free") return { best: domain, checked };
  }
  return { best: null, checked };
}
