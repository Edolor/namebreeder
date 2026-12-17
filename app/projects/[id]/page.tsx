import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Board } from "@/components/board";
import { TopBar } from "@/components/top-bar";
import { createClient } from "@/lib/supabase/server";
import type { NameRow, Rule } from "@/lib/types";

export const metadata: Metadata = {
  title: "Your canvas",
  // Private or unfinished; nothing here for a search result.
  robots: { index: false, follow: false },
};

export default async function ProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) redirect("/auth/login");

  const [project, names, projects, rules] = await Promise.all([
    supabase.from("projects").select("id, title, brief").eq("id", id).maybeSingle(),
    supabase.from("names").select("*").eq("project_id", id).order("created_at", { ascending: false }).returns<NameRow[]>(),
    supabase.from("projects").select("id, title").order("created_at", { ascending: false }),
    supabase.from("rules").select("*").eq("project_id", id).order("created_at").returns<Rule[]>(),
  ]);
  // Row-level security hides other people's projects, so theirs look exactly like missing ones.
  if (!project.data) notFound();

  return (
    <main className="flex h-svh flex-col overflow-hidden">
      <TopBar projects={projects.data ?? []} email={String(data.claims.email ?? "")} currentTitle={project.data.title} brief={project.data.brief} />
      <Board projectId={project.data.id} initialNames={names.data ?? []} initialRules={rules.data ?? []} />
    </main>
  );
}
