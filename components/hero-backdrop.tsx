/** Decorative canvas behind the hero: a dotted board with a soft glow. */
export function HeroBackdrop() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="canvas-dots absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,black_35%,transparent_75%)]" style={{ backgroundSize: "22px 22px" }} />
      <div className="absolute left-1/2 top-1/3 size-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[hsl(150_40%_80%)]/30 blur-[140px]" />
    </div>
  );
}
