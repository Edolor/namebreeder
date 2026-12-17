import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { HeroBackdrop } from "@/components/hero-backdrop";
import { HeroDemo } from "@/components/hero-demo";
import { LandingBoard } from "@/components/landing-board";
import { Logo } from "@/components/logo";
import { SiteFooter } from "@/components/site-footer";

const FEATURES = [
  { title: "Mix two names", body: "Drag one name onto another. Their meanings and sounds cross into four new names, each joined to both parents in its own round." },
  { title: "Keep what you like", body: "Every keep and pass teaches it your taste. Say why in your own words and it becomes a rule every new round follows." },
  { title: "Know it's usable", body: "Each card shows the cleanest free domain it found and how many it checked, straight from the .com, .net, .app and .dev registries." },
  { title: "Know where it comes from", body: "Keep a name and its real history opens beside it, sourced from Wiktionary, with a picture when one fits." },
];

export default function Home() {
  return (
    <main className="min-h-svh bg-background">
      <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-8">
            <Logo />
            <nav className="hidden items-center gap-6 text-sm text-muted-foreground md:flex">
              <a href="#how" className="hover:text-foreground">How it works</a>
              <a href="#try" className="hover:text-foreground">Try it</a>
            </nav>
          </div>
          <nav className="flex items-center gap-2 text-sm font-medium">
            <Link href="/auth/login" className="rounded-lg px-3 py-2 hover:bg-secondary">
              Log in
            </Link>
            <Link href="/auth/sign-up" className="rounded-lg bg-foreground px-3.5 py-2 text-background hover:bg-foreground/90">
              Sign up
            </Link>
          </nav>
        </div>
      </header>

      <section className="relative">
        <HeroBackdrop />
        <div className="relative mx-auto max-w-4xl px-6 pb-14 pt-16 text-center md:pt-24">
          <p className="text-sm font-medium text-muted-foreground">Naming for new projects</p>
          <h1 className="name-type mx-auto mt-4 max-w-3xl text-[clamp(2.75rem,7vw,5.25rem)]">Breed names like ideas, not lists.</h1>
          <p className="mx-auto mt-6 max-w-xl text-lg text-muted-foreground">
            Start from a few names. Cross the ones you like, pass on the rest, and watch a family tree grow toward the one you keep.
          </p>
          <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
            <Link href="/auth/sign-up" className="inline-flex items-center gap-2 rounded-xl bg-foreground px-5 py-3 font-medium text-background shadow-card hover:bg-foreground/90">
              Start naming free <ArrowRight className="size-4" />
            </Link>
            <a href="#try" className="rounded-xl bg-card px-5 py-3 font-medium shadow-card hover:bg-secondary">
              Try the canvas
            </a>
          </div>
        </div>
        <div className="relative mx-auto max-w-6xl px-4 pb-24 md:px-6">
          <HeroDemo />
        </div>
      </section>

      <section id="how" className="scroll-mt-20 bg-card">
        <div className="mx-auto max-w-6xl px-6 py-24">
          <p className="text-sm font-medium text-muted-foreground">How it works</p>
          <h2 className="name-type mt-3 max-w-2xl text-[clamp(2rem,4vw,3rem)]">From one line to a name you can register.</h2>
          <div className="mt-14 grid gap-x-10 gap-y-12 md:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((feature, i) => (
              <div key={feature.title}>
                <p className="name-type text-sm text-muted-foreground">{String(i + 1).padStart(2, "0")}</p>
                <h3 className="mt-3 text-lg font-semibold">{feature.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">{feature.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="try" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-24 md:px-6">
        <div className="mb-8 flex flex-col justify-between gap-3 px-2 md:flex-row md:items-end">
          <div>
            <p className="text-sm font-medium text-muted-foreground">Try it</p>
            <h2 className="name-type mt-3 text-[clamp(2rem,4vw,3rem)]">No account needed.</h2>
          </div>
          <p className="max-w-sm text-muted-foreground">Drag one name onto another and watch a round hatch. Names you keep can come with you when you sign up.</p>
        </div>
        <LandingBoard />
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-24">
        <div className="grid gap-10 rounded-3xl bg-foreground p-8 text-background md:grid-cols-2 md:p-14">
          <div>
            <p className="text-sm font-medium opacity-60">Every word has a past</p>
            <p className="name-type mt-3 text-[clamp(3rem,8vw,5.5rem)]">Canary</p>
            <p className="mt-3 max-w-md text-lg opacity-85">Canaries are named after the Canary Islands. The islands are named after dogs.</p>
            <p className="mt-6 text-sm opacity-60">
              <a className="underline" href="https://en.wiktionary.org/wiki/canary" target="_blank" rel="noreferrer">
                Wiktionary
              </a>
              , CC BY-SA 4.0
            </p>
          </div>
          <div className="flex flex-col justify-end gap-5 md:items-end md:text-right">
            <p className="name-type text-[clamp(1.75rem,3vw,2.5rem)]">Find yours in minutes.</p>
            <Link href="/auth/sign-up" className="inline-flex w-fit items-center gap-2 rounded-xl bg-background px-5 py-3 font-medium text-foreground hover:bg-background/90">
              Start naming free <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
