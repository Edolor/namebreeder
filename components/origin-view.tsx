"use client";

import type { Origin } from "@/lib/types";

const linkStyle = "font-medium text-accent-foreground hover:underline";

type Props = { name: string; story: string; origin: Origin | null; loading: boolean; message: string | null; onLoad: () => void };

export function OriginView({ name, story, origin, loading, message, onLoad }: Props) {
  return (
    <div className="flex flex-col gap-5 text-[14px] leading-relaxed animate-in fade-in duration-200">
      <section>
        <h4 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Where it&apos;s from</h4>
        {loading && <p className="mt-1 text-muted-foreground">Looking it up on Wiktionary.</p>}
        {!origin && !loading && (
          <button className="mt-2 rounded-lg bg-secondary px-3 py-1.5 text-sm font-medium hover:bg-accent" onClick={onLoad}>
            {message ? "Try again" : "Look it up"}
          </button>
        )}
        {message && <p className="mt-1">{message}</p>}
        {origin && !origin.found && <p className="mt-1">No recorded history. This one starts with you.</p>}
        {origin?.found && (
          <>
            {origin.plain ? <p className="mt-1">{origin.plain}</p> : <p className="mt-1 whitespace-pre-line">{origin.source}</p>}
            {origin.plain && (
              <details className="mt-2 text-sm">
                <summary className="cursor-pointer font-medium text-muted-foreground">Read the source</summary>
                <p className="mt-1 whitespace-pre-line">{origin.source}</p>
              </details>
            )}
            {origin.picture && (
              <figure className="mt-3">
                <img src={origin.picture.url} alt={`${name}, from Wikimedia Commons`} loading="lazy" className="max-h-56 w-full rounded-xl object-cover shadow-card" />
                <figcaption className="mt-1.5 text-xs text-muted-foreground">
                  {origin.picture.author},{" "}
                  {origin.picture.licenceUrl ? (
                    <a className={linkStyle} href={origin.picture.licenceUrl} target="_blank" rel="noreferrer">
                      {origin.picture.licence}
                    </a>
                  ) : (
                    origin.picture.licence
                  )}
                  ,{" "}
                  <a className={linkStyle} href={origin.picture.pageUrl} target="_blank" rel="noreferrer">
                    source
                  </a>
                </figcaption>
              </figure>
            )}
            <p className="mt-3 text-xs text-muted-foreground">
              <a className={linkStyle} href={origin.wiktionaryUrl} target="_blank" rel="noreferrer">
                Wiktionary
              </a>
              ,{" "}
              <a className={linkStyle} href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">
                CC BY-SA 4.0
              </a>
              {origin.plain ? ". Summarised." : "."}
            </p>
          </>
        )}
      </section>
      <section>
        <h4 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Why it fits</h4>
        <p className="mt-1">{story}</p>
      </section>
    </div>
  );
}
