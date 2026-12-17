import { notFound, redirect } from "next/navigation";
import { Board } from "@/components/board";
import { TopBar } from "@/components/top-bar";
import { createClient } from "@/lib/supabase/server";
import type { NameRow, Rule } from "@/lib/types";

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
    <main className="mx-auto flex min-h-svh max-w-7xl flex-col gap-8 px-6 py-8 md:px-12">
      <TopBar projects={projects.data ?? []} currentTitle={project.data.title} />
      <h1 className="text-lg text-muted-foreground">{project.data.brief}</h1>
      <Board projectId={project.data.id} initialNames={names.data ?? []} initialRules={rules.data ?? []} />
    </main>
  );
}
