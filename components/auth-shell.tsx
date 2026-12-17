import Link from "next/link";

const SAMPLE = [
  { name: "Ember", story: "The glow that outlasts the flame." },
  { name: "Harbor", story: "A safe place to arrive." },
];

export function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <main className="grid min-h-svh md:grid-cols-2">
      <div className="flex flex-col px-6 py-8 md:px-12">
        <Link href="/" className="name-type text-2xl">
          Namebreeder
        </Link>
        <div className="flex flex-1 items-center">
          <div className="w-full max-w-sm">{children}</div>
        </div>
      </div>
      <div aria-hidden className="hidden flex-col justify-center gap-4 bg-primary p-12 md:flex">
        {SAMPLE.map((card) => (
          <div key={card.name} className="rounded border border-foreground bg-card p-6">
            <p className="name-type text-5xl">{card.name}</p>
            <p className="mt-2">{card.story}</p>
          </div>
        ))}
        <div className="rounded border border-foreground bg-foreground p-6 text-background">
          <p className="text-sm">Ember × Harbor</p>
          <p className="name-type mt-1 text-6xl">Ashore</p>
          <p className="mt-2">Holds both ash and shore. Starred.</p>
        </div>
      </div>
    </main>
  );
}
