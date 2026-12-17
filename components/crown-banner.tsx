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
    <section className="flex flex-col gap-4 rounded border border-foreground bg-primary p-6 animate-in fade-in zoom-in-95 duration-200 md:p-10">
      <p className="text-sm font-semibold">The winner</p>
      <h2 className="name-type break-words text-[clamp(3.5rem,9vw,8rem)]">{name.name}</h2>
      <p className="max-w-2xl text-lg">{reason}</p>
      {name.origin?.found && (
        <p className="max-w-2xl">
          <span className="font-semibold">Where it&apos;s from: </span>
          {name.origin.plain ?? name.origin.source}{" "}
          <a className="font-semibold underline underline-offset-4" href={name.origin.wiktionaryUrl} target="_blank" rel="noreferrer">
            Wiktionary
          </a>
        </p>
      )}
      <button onClick={copy} className="self-start rounded bg-foreground px-5 py-3 font-semibold text-background">
        {copied ? "Copied" : "Copy to share"}
      </button>
    </section>
  );
}
