/** Decorative canvas behind the hero: the same dotted board the app uses, fading out toward the edges. */
export function HeroBackdrop() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <div
        className="canvas-dots absolute inset-0 [mask-image:radial-gradient(ellipse_70%_55%_at_50%_25%,black_15%,transparent_80%)]"
        style={{ backgroundSize: "24px 24px" }}
      />
    </div>
  );
}
