import { Logo } from "./logo";

/**
 * Shared frame for the auth pages. The form sits centred in the left column at a
 * comfortable width; on wide screens a small canvas scene fills the right half.
 */
export function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <main className="grid min-h-svh bg-background lg:grid-cols-2">
      <div className="flex min-w-0 flex-col px-6 py-6 sm:px-10">
        <div className="flex h-9 items-center">
          <Logo />
        </div>
        <div className="flex flex-1 items-center justify-center py-12">
          <div className="w-full max-w-[400px]">{children}</div>
        </div>
      </div>
      <div
        aria-hidden
        className="canvas-dots relative hidden overflow-hidden bg-secondary lg:block"
        style={{ backgroundSize: "22px 22px" }}
      >
        <svg
          className="absolute inset-0 size-full"
          viewBox="0 0 600 700"
          preserveAspectRatio="xMidYMid meet"
        >
          <path
            d="M190 300 C190 380, 300 360, 300 440"
            stroke="hsl(240 4% 72%)"
            strokeWidth="2.5"
            fill="none"
          />
          <path
            d="M410 300 C410 380, 300 360, 300 440"
            stroke="hsl(240 4% 72%)"
            strokeWidth="2.5"
            fill="none"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-24">
          <div className="flex gap-10">
            <MiniCard name="Ember" story="The glow that outlasts the flame." />
            <MiniCard name="Harbor" story="A safe place to arrive." />
          </div>
          <MiniCard name="Ashore" story="Holds both ash and shore." kept />
        </div>
      </div>
    </main>
  );
}

function MiniCard({ name, story, kept = false }: { name: string; story: string; kept?: boolean }) {
  return (
    <div className={`w-52 rounded-xl bg-card p-4 ${kept ? "shadow-float" : "shadow-card"}`}>
      <p
        className={`text-[11px] font-medium ${kept ? "text-accent-foreground" : "text-muted-foreground"}`}
      >
        {kept ? "Ember × Harbor · kept" : "Starting name"}
      </p>
      <p className="name-type mt-1 text-2xl">{name}</p>
      <p className="mt-1 text-xs text-muted-foreground">{story}</p>
    </div>
  );
}
