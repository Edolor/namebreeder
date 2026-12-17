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

export function LoginForm({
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

  const handleLogin = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    const supabase = createClient();
    setStage("working");
    setError(null);

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) throw error;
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
      <h1 className="name-type text-3xl sm:text-4xl">Log in</h1>
      <p className="mt-3 text-muted-foreground">Welcome back. Your names are where you left them.</p>
      <form onSubmit={handleLogin} className="mt-8 flex flex-col gap-5">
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
          <div className="flex items-center justify-between gap-4">
            <Label htmlFor="password">Password</Label>
            <Link
              href="/auth/forgot-password"
              className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        <Button type="submit" className="mt-1 h-11 w-full text-base [&[aria-busy=true]]:cursor-progress [&[aria-busy=true]]:opacity-100" disabled={isLoading} aria-busy={isLoading}>
          {isLoading && <Loader2 className="size-4 animate-spin" aria-hidden />}
          {stage === "working" ? "Logging in" : stage === "opening" ? "Opening your projects" : "Log in"}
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
        New here?{" "}
        <Link
          href="/auth/sign-up"
          className="font-medium text-foreground underline-offset-4 hover:underline"
        >
          Create an account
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
