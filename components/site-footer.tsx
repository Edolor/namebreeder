import Link from "next/link";
import { Logo } from "./logo";

const YEAR = 2026;

const link = "text-muted-foreground transition-colors hover:text-foreground";
const heading = "text-xs font-medium text-foreground";

export function SiteFooter() {
  return (
    <footer className="bg-secondary/70">
      <div className="mx-auto grid max-w-6xl gap-12 px-6 pb-10 pt-16 md:grid-cols-[1fr_auto] md:pt-20">
        <div className="max-w-xs">
          <Logo />
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">A canvas for finding the name of your next project, one cross at a time.</p>
        </div>
        <div className="grid grid-cols-2 gap-x-16 gap-y-3 text-sm">
          <nav aria-label="Product" className="flex flex-col gap-3">
            <p className={heading}>Product</p>
            <a href="#how" className={link}>How it works</a>
            <a href="#try" className={link}>Try it</a>
            <Link href="/auth/sign-up" className={link}>Sign up</Link>
            <Link href="/auth/login" className={link}>Log in</Link>
          </nav>
          <nav aria-label="Project" className="flex flex-col gap-3">
            <p className={heading}>Project</p>
            <a href="https://github.com/Edolor/namebreeder" target="_blank" rel="noreferrer" className={link}>Source code</a>
            <a href="https://en.wiktionary.org" target="_blank" rel="noreferrer" className={link}>Word histories</a>
          </nav>
        </div>
      </div>
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-6 pb-12 pt-6 text-sm text-muted-foreground md:flex-row md:justify-between">
        <p>
          Built by <span className="font-medium text-foreground">Aghoghomena Akasukpe</span>
        </p>
        <p>© {YEAR} Aghoghomena Akasukpe. All rights reserved.</p>
      </div>
    </footer>
  );
}
