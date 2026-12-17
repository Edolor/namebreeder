"use client";

const STEPS = [
  { title: "Drag one name onto another", body: "Or use the mix button on two names. Their meanings and sounds get combined." },
  { title: "Four new names hatch", body: "Each is linked to its parents, so you can see where it came from." },
  { title: "Keep what you like", body: "Your taste builds up, and every new batch learns from it." },
];

export function Guide() {
  return (
    <div className="rounded-2xl bg-accent/60 p-5">
      <p className="name-type text-lg">How this works</p>
      <ol className="mt-4 flex flex-col gap-4">
        {STEPS.map((step, i) => (
          <li key={step.title} className="flex gap-3">
            <span className="grid size-6 shrink-0 place-items-center rounded-full bg-card text-xs font-semibold text-accent-foreground">{i + 1}</span>
            <span>
              <span className="block text-sm font-semibold">{step.title}</span>
              <span className="block text-[13px] text-muted-foreground">{step.body}</span>
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
