"use client";

import { Globe, Loader2 } from "lucide-react";
import type { DomainResult } from "@/lib/domains/domains";

type Props = { results: DomainResult[] | null; loading: boolean; onCheck: () => void };

const LABEL: Record<DomainResult["state"], string> = { free: "Looks free", taken: "Taken", unknown: "Couldn't tell" };

/** Domains for the selected name, straight from the registries. */
export function DomainCheck({ results, loading, onCheck }: Props) {
  return (
    <section className="flex flex-col gap-2">
      <h4 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Domains</h4>
      {!results && (
        <button onClick={onCheck} disabled={loading} className="flex items-center justify-center gap-2 rounded-lg bg-secondary px-3 py-2 text-sm font-medium hover:bg-accent disabled:opacity-70">
          {loading ? <Loader2 className="size-4 animate-spin" /> : <Globe className="size-4" />}
          {loading ? "Asking the registries" : "Check domains"}
        </button>
      )}
      {results && (
        <ul className="flex flex-col gap-1.5">
          {results.map((result) => (
            <li key={result.domain} className="flex items-center justify-between gap-3 rounded-lg bg-secondary px-3 py-2 text-sm">
              <span className={`truncate font-medium ${result.state === "taken" ? "text-muted-foreground line-through" : ""}`}>{result.domain}</span>
              {result.state === "free" ? (
                <a
                  href={`https://www.namecheap.com/domains/registration/results/?domain=${result.domain}`}
                  target="_blank"
                  rel="noreferrer"
                  className="shrink-0 rounded-md bg-primary px-2 py-0.5 text-xs font-medium text-primary-foreground hover:bg-primary/90"
                >
                  {LABEL.free}
                </a>
              ) : (
                <span className="shrink-0 text-xs text-muted-foreground">{LABEL[result.state]}</span>
              )}
            </li>
          ))}
        </ul>
      )}
      {results && <p className="text-xs text-muted-foreground">Checked with the .com, .net, .app and .dev registries. &quot;Looks free&quot; means not registered; premium prices can still apply.</p>}
    </section>
  );
}
