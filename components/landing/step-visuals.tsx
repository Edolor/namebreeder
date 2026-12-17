import { Globe, Star } from "lucide-react";
import type { ReactNode } from "react";

const chip = "rounded-lg bg-card px-2.5 py-1 text-[13px] font-medium shadow-card";

function Tile({ children }: { children: ReactNode }) {
  return <div aria-hidden className="flex h-52 flex-col justify-center gap-4 overflow-hidden rounded-2xl bg-background p-5">{children}</div>;
}

export function DescribeVisual() {
  const names = ["Juniper", "Ember", "Harbor", "Pixel", "Kettle", "Morrow", "Lantern", "Fennel"];
  return (
    <Tile>
      <div className="flex items-center justify-between gap-3 rounded-xl bg-card px-4 py-3 text-sm shadow-card">
        <span className="truncate">A small studio making calm software</span>
        <span className="h-4 w-px shrink-0 animate-pulse bg-foreground" />
      </div>
      <div className="flex flex-wrap gap-1.5">
        {names.map((name) => (
          <span key={name} className={chip}>{name}</span>
        ))}
      </div>
    </Tile>
  );
}

export function BreedVisual() {
  return (
    <Tile>
      <div className="flex items-center gap-2">
        <span className={chip}>Ember</span>
        <span className="text-sm text-muted-foreground">×</span>
        <span className={chip}>Harbor</span>
      </div>
      <div className="rounded-xl bg-card p-3 shadow-card">
        <p className="text-[11px] font-medium text-muted-foreground">Round 1 · Ember × Harbor</p>
        <div className="mt-2 grid grid-cols-2 gap-1.5">
          {["Ashore", "Beacon", "Hearth", "Tempest"].map((name) => (
            <span key={name} className="rounded-md bg-background px-2 py-1 text-[13px] font-medium">{name}</span>
          ))}
        </div>
      </div>
    </Tile>
  );
}

export function KeepVisual() {
  return (
    <Tile>
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between rounded-lg bg-card px-3 py-2 shadow-card">
          <span className="text-[13px] font-medium">Hearth</span>
          <span className="flex items-center gap-1 rounded-md bg-accent px-1.5 py-0.5 text-[11px] font-medium text-accent-foreground">
            <Star className="size-3 fill-current" /> Kept
          </span>
        </div>
        <div className="flex items-center justify-between rounded-lg bg-card/60 px-3 py-2">
          <span className="text-[13px] font-medium text-muted-foreground line-through">Tempest</span>
          <span className="text-[11px] text-muted-foreground">Passed</span>
        </div>
      </div>
      <div className="rounded-lg bg-foreground px-3 py-2 text-[12.5px] text-background">
        <span className="opacity-60">Why: </span>warm, short, easy to say
      </div>
    </Tile>
  );
}

/** A still of one name card as it looks on the canvas, with the history it opens. */
export function NameCardMock() {
  return (
    <div aria-hidden className="relative mx-auto w-full max-w-lg pb-6 sm:pr-10">
      <div className="relative z-10 rounded-2xl bg-card p-5 shadow-float sm:p-7">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>Close in meaning</span>
          <Star className="size-4 fill-primary text-primary" />
        </div>
        <p className="name-type mt-2 text-[clamp(2rem,4vw,2.75rem)]">Harborlane</p>
        <p className="mt-1 text-sm leading-snug text-muted-foreground">A safe place to arrive, down a quiet road.</p>
        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
          <span className="flex items-center gap-1.5 rounded-md bg-accent px-2 py-1 font-medium text-accent-foreground">
            <Globe className="size-3.5" /> harborlane.com
          </span>
          <span className="text-muted-foreground">best of 4</span>
        </div>
      </div>
      <div className="relative -mt-3 ml-6 rounded-2xl bg-card/90 p-5 shadow-card sm:-mr-10 sm:ml-10">
        <p className="text-xs font-medium text-muted-foreground">Where it comes from</p>
        <dl className="mt-3 flex flex-col gap-2 text-sm">
          <div>
            <dt className="inline font-semibold">harbor</dt>
            <dd className="inline text-muted-foreground">: from Old English herebeorg, a shelter or lodging.</dd>
          </div>
          <div>
            <dt className="inline font-semibold">lane</dt>
            <dd className="inline text-muted-foreground">: from Old English lane, a narrow way.</dd>
          </div>
        </dl>
        <p className="mt-3 text-xs text-muted-foreground/80">Wiktionary, CC BY-SA 4.0</p>
      </div>
    </div>
  );
}
