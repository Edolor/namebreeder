import { redirect } from "next/navigation";
import { LogoutButton } from "@/components/logout-button";
import { createClient } from "@/lib/supabase/server";

export default async function ProjectsPage() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) redirect("/auth/login");

  return (
    <main className="min-h-svh px-6 py-8 md:px-12">
      <header className="flex items-center justify-between">
        <p className="name-type text-2xl">Namebreeder</p>
        <LogoutButton />
      </header>
      <h1 className="name-type mt-12 text-5xl md:text-7xl">Your projects</h1>
    </main>
  );
}
