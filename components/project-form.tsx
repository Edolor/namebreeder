"use client";

import { ArrowUp, Check, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import type { StarterKey } from "@/lib/landing/pairs";
import { CARRY_KEY } from "./landing-board";
import { Mark } from "./logo";
import { send } from "./use-names";

const EXAMPLES = [
  "A bakery for people who can't eat gluten",
  "A side project that tracks my running shoes",
  "A two-person design studio",
];

// The stages the server goes through to start a project, shown while it works.
const STEPS = [
  "Reading what you're naming",
  "Picking directions: meaning, sound and a wildcard",
  "Writing eight starting names",
  "Checking each one and laying out your canvas",
];
const STEP_MS = 1400;

export function ProjectForm() {
  const router = useRouter();
  const [brief, setBrief] = useState("");
  const [sent, setSent] = useState<string | null>(null);
  const [step, setStep] = useState(0);
  const [message, setMessage] = useState<string | null>(null);
  const [bringThem, setBringThem] = useState(true);
  const saved = useSyncExternalStore(
    () => () => {},
    () => localStorage.getItem(CARRY_KEY) ?? "[]",
    () => "[]",
  );
  const carried = useMemo(() => readCarried(saved), [saved]);

  useEffect(() => {
    if (!sent) return;
    const timer = setInterval(() => setStep((current) => Math.min(current + 1, STEPS.length - 1)), STEP_MS);
    return () => clearInterval(timer);
  }, [sent]);

  async function submit(event?: React.FormEvent) {
    event?.preventDefault();
    const text = brief.trim();
    if (sent || text.length < 3) return;
    setSent(text);
    setStep(0);
    setMessage(null);
    const result = await send<{ projectId: string }>("/api/projects", "POST", { brief: text, starterKeys: bringThem ? carried : [] });
    if (!result.ok) {
      setSent(null);
      return setMessage(result.message);
    }
    localStorage.removeItem(CARRY_KEY);
    router.push(`/projects/${result.data.projectId}`);
  }

  return (
    <div className="flex flex-col gap-5">
      <AgentLine>
        <p className="name-type text-2xl">What are we naming today?</p>
        <p className="mt-1 text-muted-foreground">Tell me in a line. I&apos;ll start you off with eight names on a canvas, then we breed from the ones you like.</p>
      </AgentLine>

      {sent && (
        <>
          <p className="max-w-[85%] self-end rounded-2xl rounded-br-md bg-primary px-4 py-3 text-primary-foreground animate-hatch">{sent}</p>
          <AgentLine>
            <ul className="flex flex-col gap-2 text-[14px]">
              {STEPS.map((label, i) => (
                <li key={label} className={`flex items-center gap-2 ${i <= step ? "text-foreground" : "text-muted-foreground/50"}`}>
                  {i < step ? <Check className="size-4 text-primary" /> : i === step ? <Loader2 className="size-4 animate-spin text-primary" /> : <span className="size-4" />}
                  {label}
                </li>
              ))}
            </ul>
          </AgentLine>
        </>
      )}

      {message && (
        <AgentLine>
          <p className="text-destructive">{message}</p>
        </AgentLine>
      )}

      {!sent && (
        <form onSubmit={submit} className="flex flex-col gap-3">
          {carried.length > 0 && (
            <label className="flex items-center gap-3 rounded-2xl bg-accent p-4 text-sm">
              <input type="checkbox" checked={bringThem} onChange={(event) => setBringThem(event.target.checked)} className="size-4 accent-[hsl(var(--primary))]" />
              <span>
                Bring <span className="font-semibold">{carried.map((key) => key.name).join(" and ")}</span> from the front page into this project?
              </span>
            </label>
          )}
          <div className="rounded-3xl bg-card p-3 shadow-float focus-within:ring-2 focus-within:ring-primary">
            <textarea
              id="brief"
              aria-label="What are you naming?"
              value={brief}
              onChange={(event) => setBrief(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  submit();
                }
              }}
              maxLength={200}
              rows={2}
              placeholder="A quiet tea shop by the sea…"
              className="w-full resize-none bg-transparent px-2 py-1 text-lg outline-none placeholder:text-muted-foreground"
            />
            <div className="flex items-center justify-between gap-3">
              <span className="px-2 text-xs text-muted-foreground">Enter to send</span>
              <button
                type="submit"
                disabled={brief.trim().length < 3}
                aria-label="Start naming"
                className="grid size-9 place-items-center rounded-full bg-primary text-primary-foreground transition-opacity disabled:opacity-30"
              >
                <ArrowUp className="size-4" />
              </button>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 text-sm">
            {EXAMPLES.map((example) => (
              <button key={example} type="button" className="rounded-full bg-card px-3 py-1.5 shadow-card hover:bg-accent" onClick={() => setBrief(example)}>
                {example}
              </button>
            ))}
          </div>
        </form>
      )}
    </div>
  );
}

function AgentLine({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex gap-3 animate-hatch">
      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-card shadow-card">
        <Mark className="size-5" />
      </span>
      <div className="min-w-0 pt-1">{children}</div>
    </div>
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
