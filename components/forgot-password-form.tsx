import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

/** Placeholder until self-serve reset exists. Nothing here talks to the server. */
export function ForgotPasswordForm() {
  return (
    <div className="flex flex-col">
      <h1 className="name-type text-3xl sm:text-4xl">Reset your password</h1>
      <p className="mt-3 text-muted-foreground">
        Self-serve password reset is coming soon. For now, this form is switched off.
      </p>
      <form className="mt-8 flex flex-col gap-5">
        <div className="grid gap-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            disabled
          />
        </div>
        <Button type="button" className="h-11 w-full text-base" disabled>
          Coming soon
        </Button>
      </form>
      <p className="mt-8 text-sm text-muted-foreground">
        Remembered it?{" "}
        <Link
          href="/auth/login"
          className="font-medium text-foreground underline-offset-4 hover:underline"
        >
          Back to log in
        </Link>
      </p>
      <Link
        href="/#try"
        className="mt-3 self-start text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
      >
        Try it first, no account needed
      </Link>
    </div>
  );
}
