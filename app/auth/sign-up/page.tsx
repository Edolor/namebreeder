import type { Metadata } from "next";
import { AuthShell } from "@/components/auth-shell";
import { SignUpForm } from "@/components/sign-up-form";

export const metadata: Metadata = {
  title: "Create an account",
  description: "Create a free Namebreeder account and start breeding names for your idea.",
  alternates: { canonical: "/auth/sign-up" },
};

export default function Page() {
  return (
    <AuthShell>
      <SignUpForm />
    </AuthShell>
  );
}
