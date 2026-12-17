/** Two names joining into one: the mix action, drawn in the same style as the app's mark. */
export function MixIcon({ className = "size-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
      <circle cx="6" cy="5.5" r="2.5" />
      <circle cx="18" cy="5.5" r="2.5" />
      <path d="M6 8 C6 13, 12 12, 12 16 M18 8 C18 13, 12 12, 12 16" />
      <circle cx="12" cy="19" r="2.5" fill="currentColor" />
    </svg>
  );
}
