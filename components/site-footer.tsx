import Link from "next/link";
import { Logo } from "./logo";

const YEAR = 2026;

export function SiteFooter() {
  return (
    <footer className="bg-secondary/60">
      <div className="mx-auto flex max-w-6xl flex-col gap-10 px-6 py-14 md:flex-row md:justify-between">
        <div className="max-w-xs">
          <Logo />
          <p className="mt-3 text-sm text-muted-foreground">A canvas for finding the name of your next project, one cross at a time.</p>
        </div>
        <nav className="grid grid-cols-2 gap-x-16 gap-y-2 text-sm">
          <p className="col-span-2 mb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground md:col-span-1">Product</p>
          <p className="hidden text-xs font-semibold uppercase tracking-wide text-muted-foreground md:block">Project</p>
          <a href="#how" className="text-muted-foreground hover:text-foreground">How it works</a>
          <a href="https://github.com/Edolor/namebreeder" target="_blank" rel="noreferrer" className="text-muted-foreground hover:text-foreground">Source code</a>
          <a href="#try" className="text-muted-foreground hover:text-foreground">Try it</a>
          <a href="https://en.wiktionary.org" target="_blank" rel="noreferrer" className="text-muted-foreground hover:text-foreground">Word histories</a>
          <Link href="/auth/sign-up" className="text-muted-foreground hover:text-foreground">Sign up</Link>
          <Link href="/auth/login" className="text-muted-foreground hover:text-foreground">Log in</Link>
        </nav>
      </div>
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-6 pb-10 text-sm text-muted-foreground md:flex-row md:justify-between">
        <p>
          Built by <span className="font-medium text-foreground">Aghoghomena Akasukpe</span>
        </p>
        <p>© {YEAR} Aghoghomena Akasukpe. All rights reserved.</p>
      </div>
    </footer>
  );
}
