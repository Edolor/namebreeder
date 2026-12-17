import Link from "next/link";
import { redirect } from "next/navigation";
import { ProjectForm } from "@/components/project-form";
import { TopBar } from "@/components/top-bar";
import { createClient } from "@/lib/supabase/server";
import type { Status } from "@/lib/types";

type ProjectSummary = { id: string; title: string; names: { status: Status }[] };

export default async function ProjectsPage() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) redirect("/auth/login");

  const { data: projects } = await supabase
    .from("projects")
    .select("id, title, names(status)")
    .order("created_at", { ascending: false })
    .returns<ProjectSummary[]>();
  const list = projects ?? [];

  return (
    <main className="mx-auto flex min-h-svh max-w-6xl flex-col gap-14 px-6 py-8 md:px-12">
      <TopBar projects={list} />
      <ProjectForm />
      <section>
        <h2 className="text-sm font-semibold text-muted-foreground">Your projects</h2>
        {list.length === 0 ? (
          <p className="mt-3 text-lg">Nothing yet. Describe what you are naming above and eight names will be waiting.</p>
        ) : (
          <ul className="mt-3 flex flex-col">
            {list.map((project) => {
              const starred = project.names.filter((name) => name.status === "starred" || name.status === "crowned").length;
              return (
                <li key={project.id}>
                  <Link href={`/projects/${project.id}`} className="flex items-baseline justify-between gap-4 py-3 hover:text-primary">
                    <span className="name-type text-3xl md:text-5xl">{project.title}</span>
                    <span className="shrink-0 text-sm text-muted-foreground">{starred} starred</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </main>
  );
}
