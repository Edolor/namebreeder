const CARDS = [
  { name: "Ember", note: "Starting name", x: "6%", y: "14%", rotate: -4 },
  { name: "Harbor", note: "Starting name", x: "16%", y: "58%", rotate: 3 },
  { name: "Ashore", note: "Ember × Harbor", x: "79%", y: "18%", rotate: 4, kept: true },
  { name: "Beacon", note: "Ember × Harbor", x: "72%", y: "60%", rotate: -3 },
];

/** Decorative canvas behind the hero: a dotted board with a few bred names floating on it. */
export function HeroBackdrop() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="canvas-dots absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,black_35%,transparent_75%)]" style={{ backgroundSize: "22px 22px" }} />
      <div className="absolute left-1/2 top-1/3 size-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/20 blur-[120px]" />
      <svg className="absolute inset-0 hidden size-full lg:block" preserveAspectRatio="none" viewBox="0 0 100 100">
        <path d="M14 22 C 40 30, 60 12, 82 24" stroke="hsl(246 96% 68% / 0.45)" strokeWidth="0.25" fill="none" strokeDasharray="1 1" />
        <path d="M24 64 C 45 70, 60 40, 82 26" stroke="hsl(246 96% 68% / 0.45)" strokeWidth="0.25" fill="none" strokeDasharray="1 1" />
        <path d="M82 26 C 82 45, 78 50, 78 62" stroke="hsl(246 96% 68% / 0.45)" strokeWidth="0.25" fill="none" strokeDasharray="1 1" />
      </svg>
      {CARDS.map((card) => (
        <div
          key={card.name}
          className={`absolute hidden w-40 rounded-xl bg-card/90 p-3 shadow-lift backdrop-blur lg:block ${card.kept ? "ring-2 ring-primary" : ""}`}
          style={{ left: card.x, top: card.y, transform: `rotate(${card.rotate}deg)` }}
        >
          <p className="text-[10px] font-medium text-muted-foreground">{card.note}</p>
          <p className="name-type pb-0.5 text-xl">{card.name}</p>
        </div>
      ))}
    </div>
  );
}
