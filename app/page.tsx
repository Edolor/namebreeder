import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { HeroBackdrop } from "@/components/hero-backdrop";
import { HeroDemo } from "@/components/hero-demo";
import { SectionIntro } from "@/components/landing/section-intro";
import { BreedVisual, DescribeVisual, KeepVisual, NameCardMock } from "@/components/landing/step-visuals";
import { TryHints } from "@/components/landing/try-intro";
import { LandingBoard } from "@/components/landing-board";
import { Logo } from "@/components/logo";
import { SiteFooter } from "@/components/site-footer";

const STEPS = [
  { title: "Describe it", body: "Say what you are naming in one line. Eight starting names land on a canvas.", Visual: DescribeVisual },
  { title: "Breed two names", body: "Drag one name onto another. Four new names hatch in a round that remembers both parents.", Visual: BreedVisual },
  { title: "Keep what you like", body: "Keep or pass, and say why in your own words. Every round after follows your taste.", Visual: KeepVisual },
];

const VALUES = [
  { title: "A domain you can buy", body: "Every name shows the best free domain it found, checked live against the .com, .net, .app, .dev and .io registries." },
  { title: "A history you can trust", body: "Keep a name to read where its words come from, sourced from Wiktionary, not made up." },
];

// One rhythm for every section: the same container, side padding and vertical padding.
const CONTAINER = "mx-auto max-w-6xl px-5 sm:px-6";
const SECTION_Y = "py-24 md:py-32";

const primaryButton = "inline-flex items-center gap-2 rounded-xl bg-foreground px-5 py-3 font-medium text-background shadow-card transition-colors hover:bg-foreground/90";
const secondaryButton = "inline-flex items-center rounded-xl bg-card px-5 py-3 font-medium shadow-card transition-colors hover:bg-secondary";

export default function Home() {
  return (
    <main className="min-h-svh overflow-x-clip bg-background">
      <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-md">
        <div className={`${CONTAINER} flex h-16 items-center justify-between`}>
          <div className="flex items-center gap-10">
            <Logo />
            <nav className="hidden items-center gap-7 text-sm text-muted-foreground md:flex">
              <a href="#how" className="transition-colors hover:text-foreground">How it works</a>
              <a href="#try" className="transition-colors hover:text-foreground">Try it</a>
            </nav>
          </div>
          <nav className="flex items-center gap-1.5 text-sm font-medium">
            <Link href="/auth/login" className="rounded-lg px-3 py-2 transition-colors hover:bg-secondary">
              Log in
            </Link>
            <Link href="/auth/sign-up" className="rounded-lg bg-foreground px-3.5 py-2 text-background transition-colors hover:bg-foreground/90">
              Sign up
            </Link>
          </nav>
        </div>
      </header>

      <section className="relative">
        <HeroBackdrop />
        <div className="relative mx-auto max-w-4xl px-5 pb-16 pt-16 text-center sm:px-6 md:pb-20 md:pt-28">
          <p className="inline-flex items-center gap-2 rounded-full bg-card px-3 py-1.5 text-[13px] font-medium text-muted-foreground shadow-card">
            <span className="size-1.5 rounded-full bg-accent-foreground" />
            Names with a free domain and a real past
          </p>
          <h1 className="name-type mx-auto mt-7 max-w-3xl text-balance text-[clamp(2.75rem,7.5vw,5.75rem)]">Breed names like ideas, not lists.</h1>
          <p className="mx-auto mt-7 max-w-xl text-pretty text-lg leading-relaxed text-muted-foreground md:text-xl">
            Describe what you are naming in one line. Cross the names you like, pass on the rest, and keep the one that feels right.
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            <Link href="/auth/sign-up" className={primaryButton}>
              Start naming free <ArrowRight className="size-4" />
            </Link>
            <a href="#try" className={secondaryButton}>
              Try it here first
            </a>
          </div>
        </div>
        <div className="relative mx-auto max-w-7xl px-3 pb-24 sm:px-6 md:pb-32">
          <HeroDemo />
        </div>
      </section>

      <section id="how" className="scroll-mt-16 bg-card">
        <div className={`${CONTAINER} ${SECTION_Y}`}>
          <SectionIntro eyebrow="How it works" title="From one line to a name you can register.">
            Three moves, all on one canvas. Each round builds on the names you liked last time.
          </SectionIntro>
          <ol className="mt-14 grid gap-12 md:mt-20 md:grid-cols-3 md:gap-8">
            {STEPS.map(({ title, body, Visual }, i) => (
              <li key={title}>
                <Visual />
                <p className="mt-7 text-xs font-medium tabular-nums text-muted-foreground">0{i + 1}</p>
                <h3 className="mt-2 text-lg font-semibold">{title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">{body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="bg-paper">
        <div className={`${CONTAINER} ${SECTION_Y} grid items-center gap-16 lg:grid-cols-2 lg:gap-12`}>
          <div>
            <SectionIntro eyebrow="What every name comes with" title="Not just a word. A domain and a past.">
              A name is only useful if you can own it and explain it. Namebreeder shows both on every card.
            </SectionIntro>
            <dl className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              {VALUES.map((value) => (
                <div key={value.title}>
                  <dt className="font-semibold">{value.title}</dt>
                  <dd className="mt-2 text-[15px] leading-relaxed text-muted-foreground">{value.body}</dd>
                </div>
              ))}
            </dl>
          </div>
          <NameCardMock />
        </div>
      </section>

      <section id="try" className="scroll-mt-16">
        <div className={`${CONTAINER} ${SECTION_Y}`}>
          <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
            <SectionIntro eyebrow="Try it" title="Breed a few names right here.">
              No account and nothing to install. Four names are waiting on the board below.
            </SectionIntro>
            <Link href="/auth/sign-up" className={`${secondaryButton} hidden shrink-0 gap-2 md:inline-flex`}>
              Name your own project <ArrowRight className="size-4" />
            </Link>
          </div>
          <div className="mt-12 flex flex-col gap-3 md:mt-14">
            <TryHints />
            <LandingBoard />
          </div>
        </div>
      </section>

      <section className="pb-24 md:pb-32">
        <div className={CONTAINER}>
          <div className="grid gap-12 rounded-[28px] bg-foreground px-7 py-10 text-background sm:px-10 md:grid-cols-[1.3fr_1fr] md:px-14 md:py-16">
            <div>
              <p className="text-sm font-medium opacity-60">Every word has a past</p>
              <p className="name-type mt-4 text-[clamp(3.25rem,9vw,6rem)]">Canary</p>
              <p className="mt-4 max-w-md text-pretty text-lg leading-relaxed opacity-85">Canaries are named after the Canary Islands. The islands are named after dogs.</p>
              <p className="mt-8 text-sm opacity-60">
                <a className="underline underline-offset-2" href="https://en.wiktionary.org/wiki/canary" target="_blank" rel="noreferrer">
                  Wiktionary
                </a>
                , CC BY-SA 4.0
              </p>
            </div>
            <div className="flex flex-col justify-end gap-6 md:items-end md:text-right">
              <p className="name-type max-w-xs text-balance text-[clamp(1.75rem,3vw,2.5rem)]">Find a name worth keeping.</p>
              <div className="flex flex-wrap gap-3 md:justify-end">
                <Link href="/auth/sign-up" className="inline-flex items-center gap-2 rounded-xl bg-accent px-5 py-3 font-medium text-accent-foreground transition-colors hover:bg-accent/90">
                  Start naming free <ArrowRight className="size-4" />
                </Link>
                <a href="#try" className="inline-flex items-center rounded-xl bg-background/10 px-5 py-3 font-medium transition-colors hover:bg-background/15">
                  Try it first
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
