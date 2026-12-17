"use client";

import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import { friendlyAuthError } from "@/lib/auth/errors";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useState } from "react";

export function SignUpForm({
  className,
  ...props
}: React.ComponentPropsWithoutRef<"div">) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  // Stays busy until the next page has loaded, so the button never snaps back mid-redirect.
  const [stage, setStage] = useState<"idle" | "working" | "opening">("idle");
  const isLoading = stage !== "idle";
  const router = useRouter();

  const handleSignUp = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    const supabase = createClient();
    setStage("working");
    setError(null);

    try {
      const { data, error } = await supabase.auth.signUp({ email, password });
      if (error) throw error;
      if (!data.session) {
        setError("Your account was made, but we could not sign you in. Try logging in.");
        setStage("idle");
        return;
      }
      setStage("opening");
      router.push("/projects");
      router.refresh();
    } catch (error: unknown) {
      setError(friendlyAuthError(error instanceof Error ? error.message : undefined));
      setStage("idle");
    }
  };

  return (
    <div className={cn("flex flex-col", className)} {...props}>
      <h1 className="name-type text-3xl sm:text-4xl">Create your account</h1>
      <p className="mt-3 text-muted-foreground">Make an account to start breeding names.</p>
      <form onSubmit={handleSignUp} className="mt-8 flex flex-col gap-5">
        <div className="grid gap-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
            placeholder="At least 6 characters"
            minLength={6}
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        <Button type="submit" className="mt-1 h-11 w-full text-base [&[aria-busy=true]]:cursor-progress [&[aria-busy=true]]:opacity-100" disabled={isLoading} aria-busy={isLoading}>
          {isLoading && <Loader2 className="size-4 animate-spin" aria-hidden />}
          {stage === "working" ? "Creating your account" : stage === "opening" ? "Opening your projects" : "Sign up"}
        </Button>
          {error && (
            <p
              role="alert"
              className="rounded-lg bg-destructive/10 px-3 py-2.5 text-sm font-medium text-destructive"
            >
              {error}
            </p>
          )}
      </form>
      <p className="mt-8 text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link
          href="/auth/login"
          className="font-medium text-foreground underline-offset-4 hover:underline"
        >
          Log in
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
