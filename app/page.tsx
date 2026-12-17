import { ArrowRight, BookOpen, ThumbsUp } from "lucide-react";
import Link from "next/link";
import { MixIcon } from "@/components/canvas/mix-icon";
import { HeroBackdrop } from "@/components/hero-backdrop";
import { HeroDemo } from "@/components/hero-demo";
import { LandingBoard } from "@/components/landing-board";
import { Logo } from "@/components/logo";

const STEPS = [
  { icon: MixIcon, title: "Mix two names", body: "Drag one onto another. Their meanings and sounds are crossed into four new names, linked to their parents." },
  { icon: ThumbsUp, title: "Keep what you like", body: "Each choice teaches it your taste. Say why in your own words and it becomes a rule every batch follows." },
  { icon: BookOpen, title: "Know where it comes from", body: "Keep a name and its real history opens beside it, sourced from Wiktionary, with a picture when one fits." },
];

export default function Home() {
  return (
    <main className="min-h-svh bg-background">
      <header className="relative z-10 mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <Logo />
        <nav className="flex items-center gap-2 text-sm font-medium">
          <Link href="/auth/login" className="rounded-lg px-3 py-2 hover:bg-secondary">
            Log in
          </Link>
          <Link href="/auth/sign-up" className="rounded-lg bg-foreground px-3 py-2 text-background hover:bg-foreground/90">
            Sign up
          </Link>
        </nav>
      </header>

      <section className="relative">
        <HeroBackdrop />
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-6 pb-16 pt-14 text-center md:pb-24 md:pt-24 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-14 lg:text-left">
          <div>
            <p className="mx-auto w-fit rounded-full bg-accent px-3 py-1 text-xs font-medium text-accent-foreground lg:mx-0">A naming tool for new projects</p>
            <h1 className="name-type mx-auto mt-5 max-w-3xl text-[clamp(2.6rem,6vw,4.75rem)] lg:mx-0 lg:text-[clamp(2.6rem,4.6vw,4.25rem)]">Breed names like ideas, not lists.</h1>
            <p className="mx-auto mt-5 max-w-xl text-lg text-muted-foreground lg:mx-0">
              Start from a few names. Cross the ones you like, pass on the rest, and watch a family tree of names grow toward the one you keep.
            </p>
            <Link href="/auth/sign-up" className="mt-8 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 font-medium text-primary-foreground shadow-card hover:bg-primary/90">
              Start naming <ArrowRight className="size-4" />
            </Link>
          </div>
          <HeroDemo />
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 md:px-6">
        <p className="mb-4 text-center text-sm font-medium text-muted-foreground">Try it here. No account needed.</p>
        <LandingBoard />
      </section>

      <section className="mx-auto grid max-w-6xl gap-4 px-6 py-20 md:grid-cols-3">
        {STEPS.map((step) => (
          <div key={step.title} className="rounded-2xl bg-card p-6 shadow-card">
            <span className="grid size-10 place-items-center rounded-xl bg-accent text-accent-foreground">
              <step.icon className="size-5" />
            </span>
            <h2 className="name-type mt-5 text-xl">{step.title}</h2>
            <p className="mt-2 text-[15px] text-muted-foreground">{step.body}</p>
          </div>
        ))}
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-24">
        <div className="rounded-3xl bg-foreground p-8 text-background md:p-14">
          <p className="text-sm font-medium opacity-60">Every word has a past</p>
          <p className="name-type mt-3 text-[clamp(3rem,9vw,6.5rem)]">Canary</p>
          <p className="mt-3 max-w-xl text-lg opacity-85">Canaries are named after the Canary Islands. The islands are named after dogs.</p>
          <p className="mt-6 text-sm opacity-60">
            <a className="underline" href="https://en.wiktionary.org/wiki/canary" target="_blank" rel="noreferrer">
              Wiktionary
            </a>
            , CC BY-SA 4.0
          </p>
        </div>
      </section>
    </main>
  );
}
