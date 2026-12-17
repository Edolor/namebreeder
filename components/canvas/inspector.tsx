"use client";

import { Crown, MousePointerClick, ThumbsDown, ThumbsUp, X } from "lucide-react";
import { MixIcon } from "./mix-icon";
import type { NameRow, Rule } from "@/lib/types";
import { CrownBanner } from "../crown-banner";
import { FeedbackPanel } from "../feedback-panel";
import { OriginView } from "../origin-view";
import { SayWhy } from "../say-why";
import { TastePanel } from "../taste-panel";
import { DomainCheck } from "./domain-check";
import { Guide } from "./guide";
import type { BestDomain, DomainResult } from "@/lib/domains/domains";
import type { Question } from "../use-feedback";

type Props = {
  names: NameRow[];
  showGuide: boolean;
  selected: NameRow | null;
  parents: string | null;
  origin: { loading: boolean; message: string | null };
  winner: NameRow | null;
  crownReason: string | null;
  question: Question | null;
  rules: Rule[];
  onClose: () => void;
  onRate: (status: NameRow["status"]) => void;
  onCrown: () => void;
  onBreedWith: () => void;
  onLoadOrigin: () => void;
  onSayWhy: (text: string) => Promise<string | null>;
  onAnswer: (text: string) => Promise<string | null>;
  onSkip: () => void;
  onRemoveRule: (id: string) => void;
  domains: { results: DomainResult[] | null; loading: boolean };
  onCheckDomains: () => void;
  quickDomains?: BestDomain;
};

const action = "flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition-colors";

export function Inspector(props: Props) {
  const { selected } = props;
  return (
    <aside
      onPointerDown={(e) => e.stopPropagation()}
      className="flex h-full w-full flex-col overflow-y-auto bg-card md:w-[360px] md:shadow-[-1px_0_0_hsl(var(--border))]"
    >
      {selected ? <NameDetails {...props} selected={selected} /> : <Overview {...props} />}
    </aside>
  );
}

function NameDetails({ selected, parents, origin, domains, quickDomains, onCheckDomains, onClose, onRate, onCrown, onBreedWith, onLoadOrigin, onSayWhy }: Props & { selected: NameRow }) {
  const kept = selected.status === "starred" || selected.status === "crowned";
  const killed = selected.status === "killed";
  return (
    <div key={selected.id} className="flex flex-col gap-6 p-5 animate-in fade-in duration-200">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-muted-foreground">{parents ? `Bred from ${parents}` : "Starting name"}</p>
          <h2 className="name-type mt-1 break-words text-4xl">{selected.name}</h2>
        </div>
        <button onClick={onClose} aria-label="Close" className="grid size-8 shrink-0 place-items-center rounded-lg text-muted-foreground hover:bg-secondary">
          <X className="size-4" />
        </button>
      </div>
      <div className="flex gap-2">
        <button onClick={() => onRate(kept ? "new" : "starred")} className={`${action} ${kept ? "bg-primary text-primary-foreground" : "bg-secondary hover:bg-accent"}`}>
          <ThumbsUp className="size-4" /> {kept ? "Kept" : "Keep it"}
        </button>
        <button onClick={() => onRate(killed ? "new" : "killed")} className={`${action} ${killed ? "bg-foreground text-background" : "bg-secondary hover:bg-accent"}`}>
          <ThumbsDown className="size-4" /> {killed ? "Passed" : "Not for me"}
        </button>
      </div>
      <p className="-mt-3 text-xs text-muted-foreground">
        Keeping teaches it what you like and looks up the word&apos;s history. Mixing two names hatches four new ones.
      </p>
      <div className="flex flex-col gap-2">
        <button onClick={onBreedWith} className={`${action} bg-secondary hover:bg-accent`}>
          <MixIcon /> Mix with another
        </button>
        {kept && (
          <button onClick={onCrown} disabled={selected.status === "crowned"} className={`${action} bg-secondary hover:bg-accent disabled:opacity-60`}>
            <Crown className="size-4" /> {selected.status === "crowned" ? "Your final name" : "Choose as final name"}
          </button>
        )}
      </div>
      {kept ? (
        <OriginView name={selected.name} story={selected.story} origin={selected.origin} loading={origin.loading} message={origin.message} onLoad={onLoadOrigin} />
      ) : (
        <section className="text-[14px] leading-relaxed">
          <h4 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Why it fits</h4>
          <p className="mt-1">{selected.story}</p>
          <p className="mt-3 text-[13px] text-muted-foreground">Keep it to look up where the word really comes from.</p>
        </section>
      )}
      <DomainCheck results={domains.results ?? quickDomains?.checked ?? null} recommended={quickDomains?.best ?? null} partial={!domains.results} loading={domains.loading} onCheck={onCheckDomains} />
      <section className="flex flex-col gap-2">
        <h4 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Tell it why</h4>
        <SayWhy onSend={onSayWhy} placeholder="What works? What doesn&apos;t?" />
        <p className="text-xs text-muted-foreground">Clear wishes become rules every new batch follows.</p>
      </section>
    </div>
  );
}

function Overview({ names, showGuide, winner, crownReason, question, rules, onAnswer, onSkip, onRemoveRule }: Props) {
  return (
    <div className="flex flex-col gap-6 p-5">
      {showGuide && <Guide />}
      {winner && <CrownBanner name={winner} reason={crownReason ?? winner.story} />}
      <FeedbackPanel question={question} rules={[]} onAnswer={onAnswer} onSkip={onSkip} onRemoveRule={onRemoveRule} />
      <TastePanel names={names} />
      <FeedbackPanel question={null} rules={rules} onAnswer={onAnswer} onSkip={onSkip} onRemoveRule={onRemoveRule} />
      <p className="flex items-center gap-2 rounded-xl bg-secondary p-3 text-[13px] text-muted-foreground">
        <MousePointerClick className="size-4 shrink-0" /> Click any name to see why it fits and where it comes from.
      </p>
    </div>
  );
}
