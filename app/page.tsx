import Link from "next/link";
import { LandingBoard } from "@/components/landing-board";

export default function Home() {
  return (
    <main className="mx-auto flex min-h-svh max-w-7xl flex-col px-6 py-8 md:px-12">
      <header className="flex items-center justify-between">
        <p className="name-type text-2xl">Namebreeder</p>
        <nav className="flex gap-5 text-sm font-semibold">
          <Link href="/auth/login" className="underline-offset-4 hover:underline">
            Log in
          </Link>
          <Link href="/auth/sign-up" className="underline-offset-4 hover:underline">
            Sign up
          </Link>
        </nav>
      </header>

      <h1 className="name-type mt-10 text-[clamp(3.5rem,11vw,10rem)]">Breed a name worth keeping.</h1>
      <p className="mt-4 max-w-2xl text-xl">For anyone starting something and hating every name so far.</p>

      <section className="mt-10">
        <LandingBoard />
      </section>

      <section className="mt-24 flex flex-col gap-6">
        <p className="text-sm font-semibold text-muted-foreground">Every word has a past.</p>
        <p className="name-type text-[clamp(4rem,16vw,14rem)]">Canary</p>
        <p className="max-w-2xl text-2xl">Canaries are named after the Canary Islands. The islands are named after dogs.</p>
        <p className="text-sm">
          <a className="font-semibold underline underline-offset-4" href="https://en.wiktionary.org/wiki/canary" target="_blank" rel="noreferrer">
            Wiktionary
          </a>
          , CC BY-SA 4.0. Star a name in your own project and its real history opens beside it.
        </p>
      </section>

      <section className="my-24">
        <Link href="/auth/sign-up" className="name-type inline-block rounded bg-primary px-8 py-5 text-3xl md:text-5xl">
          Keep breeding
        </Link>
      </section>
    </main>
  );
}
