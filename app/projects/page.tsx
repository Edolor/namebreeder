import type { Metadata } from "next";
import { ArrowRight, Star } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { DemoReel } from "@/components/demo-reel";
import { ProjectForm } from "@/components/project-form";
import { TopBar } from "@/components/top-bar";
import { createClient } from "@/lib/supabase/server";
import type { Status } from "@/lib/types";

export const metadata: Metadata = {
  title: "Your projects",
  // Private or unfinished; nothing here for a search result.
  robots: { index: false, follow: false },
};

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
    <main className="flex min-h-svh flex-col">
      <TopBar projects={list} email={String(data.claims.email ?? "")} />
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-14 px-6 py-14">
      <ProjectForm />
      <section>
        <h2 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Your naming sessions</h2>
        {list.length === 0 ? (
          <p className="mt-3 rounded-2xl bg-card p-6 text-muted-foreground shadow-card">Nothing yet. Describe what you are naming above and eight names will be waiting on your canvas.</p>
        ) : (
          <ul className="mt-3 grid gap-3 sm:grid-cols-2">
            {list.map((project) => {
              const starred = project.names.filter((name) => name.status === "starred" || name.status === "crowned").length;
              return (
                <li key={project.id}>
                  <Link
                    href={`/projects/${project.id}`}
                    className="group flex h-full flex-col gap-6 rounded-2xl bg-card p-5 shadow-card transition-shadow hover:shadow-lift"
                  >
                    <span className="name-type text-2xl">{project.title}</span>
                    <span className="mt-auto flex items-center justify-between text-sm text-muted-foreground">
                      <span className="flex items-center gap-1.5">
                        <Star className="size-4" /> {starred} kept of {project.names.length}
                      </span>
                      <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>
      <section>
        <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">See it in action</h2>
        <DemoReel />
      </section>
      </div>
    </main>
  );
}
