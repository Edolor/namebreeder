"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";

export function TrySignupNudge({ onDismiss }: { onDismiss: () => void }) {
  return (
    <div
      onPointerDown={(event) => event.stopPropagation()}
      className="absolute inset-0 z-50 grid place-items-center bg-background/55 p-4 backdrop-blur-[2px]"
    >
      <div role="dialog" aria-labelledby="try-nudge-title" className="w-full max-w-sm rounded-2xl bg-card p-6 shadow-float animate-hatch">
        <p className="text-xs font-medium text-accent-foreground">
          <span className="rounded-full bg-accent px-2.5 py-1">Five mixes in</span>
        </p>
        <h3 id="try-nudge-title" className="mt-4 text-xl font-semibold tracking-tight">Ready to breed your own?</h3>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Sign up to breed any names live for your own project, and keep the ones you liked.
        </p>
        <div className="mt-6 flex items-center gap-2">
          <Link href="/auth/sign-up" className="inline-flex items-center gap-2 rounded-xl bg-foreground px-4 py-2.5 text-sm font-medium text-background shadow-card transition-opacity hover:opacity-90">
            Sign up
            <ArrowRight className="size-4" />
          </Link>
          <button onClick={onDismiss} className="rounded-xl px-4 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground">
            Keep playing
          </button>
        </div>
      </div>
    </div>
  );
}
