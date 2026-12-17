"use client";

import { useState } from "react";
import type { NameRow } from "@/lib/types";

export function CrownBanner({ name, reason }: { name: NameRow; reason: string }) {
  const [copied, setCopied] = useState(false);
  const originLink = name.origin?.found ? name.origin.wiktionaryUrl : null;

  async function copy() {
    const lines = [`${name.name}`, reason, originLink ? `Where the word comes from: ${originLink}` : null];
    await navigator.clipboard.writeText(lines.filter(Boolean).join("\n\n"));
    setCopied(true);
  }

  return (
    <section className="flex flex-col gap-3 rounded-2xl bg-primary p-5 text-primary-foreground animate-hatch">
      <p className="text-xs font-semibold uppercase tracking-wide opacity-80">Your final name</p>
      <h2 className="name-type break-words text-4xl">{name.name}</h2>
      <p className="text-sm">{reason}</p>
      {name.origin?.found && (
        <p className="text-sm opacity-90">
          <span className="font-semibold">Where it&apos;s from: </span>
          {name.origin.plain ?? name.origin.source}{" "}
          <a className="font-semibold underline" href={name.origin.wiktionaryUrl} target="_blank" rel="noreferrer">
            Wiktionary
          </a>
        </p>
      )}
      <button onClick={copy} className="self-start rounded-lg bg-card px-4 py-2 text-sm font-medium text-foreground">
        {copied ? "Copied" : "Copy to share"}
      </button>
    </section>
  );
}
