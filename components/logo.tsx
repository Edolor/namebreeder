import Link from "next/link";

/** Two parent dots joined into one: the app's mark, also used wherever the assistant speaks. */
export function Mark({ className = "size-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
        <circle cx="6" cy="6" r="3.2" fill="hsl(var(--foreground))" />
        <circle cx="18" cy="6" r="3.2" fill="hsl(var(--foreground))" />
        <path d="M6 9 C6 14, 12 13, 12 17 M18 9 C18 14, 12 13, 12 17" stroke="hsl(var(--foreground))" strokeWidth="1.8" fill="none" />
        <circle cx="12" cy="19" r="3.2" fill="hsl(var(--primary))" />
    </svg>
  );
}

export function Logo({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="flex items-center gap-2">
      <Mark />
      <span className="name-type text-[17px]">Namebreeder</span>
    </Link>
  );
}
