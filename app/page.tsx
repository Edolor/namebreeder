import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-svh px-6 py-10 md:px-12">
      <p className="name-type text-2xl">Namebreeder</p>
      <h1 className="name-type mt-16 text-[clamp(3.5rem,11vw,10rem)]">
        Breed a name worth keeping.
      </h1>
      <p className="mt-6 max-w-xl text-lg text-muted-foreground">
        For anyone starting something and hating every name so far.
      </p>
      <div className="mt-10 flex gap-6 text-lg font-semibold">
        <Link href="/auth/sign-up" className="rounded bg-primary px-5 py-3">
          Sign up
        </Link>
        <Link href="/auth/login" className="px-1 py-3 underline underline-offset-4">
          Log in
        </Link>
      </div>
    </main>
  );
}
