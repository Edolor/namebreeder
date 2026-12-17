const HINTS = [
  { title: "Drag one name onto another", body: "Four new names hatch in a round of their own." },
  { title: "Keep the ones you like", body: "Thumbs up or down. It learns what you mean." },
  { title: "Sign up to breed your own", body: "Names you keep here come with you." },
];

/** Three short steps sitting right on top of the demo board, so the instructions read as part of it. */
export function TryHints() {
  return (
    <ol className="grid gap-2 sm:grid-cols-3 sm:gap-3">
      {HINTS.map((hint, i) => (
        <li key={hint.title} className="flex items-start gap-3 rounded-2xl bg-card px-4 py-4 shadow-card sm:px-5">
          <span className="grid size-6 shrink-0 place-items-center rounded-full bg-foreground text-xs font-semibold text-background">{i + 1}</span>
          <div className="min-w-0">
            <p className="text-[15px] font-medium leading-6">{hint.title}</p>
            <p className="mt-0.5 text-sm text-muted-foreground">{hint.body}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
