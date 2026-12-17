"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState, useSyncExternalStore } from "react";
import type { StarterKey } from "@/lib/landing/pairs";
import { CARRY_KEY } from "./landing-board";
import { send } from "./use-names";

const EXAMPLES = [
  "A bakery for people who can't eat gluten",
  "A side project that tracks my running shoes",
  "A two-person design studio",
];

export function ProjectForm() {
  const router = useRouter();
  const [brief, setBrief] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [bringThem, setBringThem] = useState(true);
  const saved = useSyncExternalStore(
    () => () => {},
    () => localStorage.getItem(CARRY_KEY) ?? "[]",
    () => "[]",
  );
  const carried = useMemo(() => readCarried(saved), [saved]);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (saving) return;
    setSaving(true);
    setMessage(null);
    const starterKeys = bringThem ? carried : [];
    const result = await send<{ projectId: string }>("/api/projects", "POST", { brief, starterKeys });
    if (!result.ok) {
      setSaving(false);
      return setMessage(result.message);
    }
    localStorage.removeItem(CARRY_KEY);
    router.push(`/projects/${result.data.projectId}`);
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <label htmlFor="brief" className="name-type text-4xl md:text-6xl">
        What are you naming?
      </label>
      <textarea
        id="brief"
        value={brief}
        onChange={(event) => setBrief(event.target.value)}
        minLength={3}
        maxLength={200}
        required
        rows={2}
        placeholder="One line is enough"
        className="w-full resize-none rounded border border-foreground bg-card p-4 text-xl md:text-2xl"
      />
      <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
        <span className="text-muted-foreground">Try:</span>
        {EXAMPLES.map((example) => (
          <button key={example} type="button" className="font-semibold underline-offset-4 hover:underline" onClick={() => setBrief(example)}>
            {example}
          </button>
        ))}
      </div>
      {carried.length > 0 && (
        <label className="flex items-center gap-3 rounded border border-foreground bg-card p-4">
          <input type="checkbox" checked={bringThem} onChange={(event) => setBringThem(event.target.checked)} className="size-5 accent-[#FF4B33]" />
          <span>
            Bring <span className="font-semibold">{carried.map((key) => key.name).join(" and ")}</span> from the front page into this
            project?
          </span>
        </label>
      )}
      {message && <p className="font-semibold">{message}</p>}
      <button type="submit" disabled={saving} className="self-start rounded bg-primary px-6 py-3 text-lg font-semibold disabled:opacity-60">
        {saving ? "Finding eight names to start with" : "Start naming"}
      </button>
    </form>
  );
}

function readCarried(saved: string): StarterKey[] {
  try {
    const parsed: unknown = JSON.parse(saved);
    return Array.isArray(parsed) ? (parsed as StarterKey[]).slice(0, 8) : [];
  } catch {
    return [];
  }
}
