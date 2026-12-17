import type { Metadata } from "next";
import { ArrowRight, Crown } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ProjectForm } from "@/components/project-form";
import { TopBar } from "@/components/top-bar";
import { createClient } from "@/lib/supabase/server";
import type { Status } from "@/lib/types";

export const metadata: Metadata = {
  title: "Your projects",
  // Private or unfinished; nothing here for a search result.
  robots: { index: false, follow: false },
};

type ProjectSummary = { id: string; title: string; names: { name: string; status: Status; created_at: string }[] };

const PREVIEW_COUNT = 3;

export default async function ProjectsPage() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) redirect("/auth/login");

  const { data: projects } = await supabase
    .from("projects")
    .select("id, title, names(name, status, created_at)")
    .order("created_at", { ascending: false })
    .returns<ProjectSummary[]>();
  const list = projects ?? [];

  return (
    <main className="flex min-h-svh flex-col">
      <TopBar projects={list} email={String(data.claims.email ?? "")} />
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-12 px-5 py-10 sm:px-6 sm:py-14">
      <ProjectForm />
      <section>
        <h2 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Your naming sessions</h2>
        {list.length === 0 ? (
          <p className="mt-3 rounded-2xl bg-card p-6 text-muted-foreground shadow-card">Nothing yet. Describe what you are naming above and eight names will be waiting on your canvas.</p>
        ) : (
          <ul className="mt-3 grid gap-3 sm:grid-cols-2">
            {list.map((project) => {
              const winner = project.names.find((name) => name.status === "crowned");
              const kept = project.names
                .filter((name) => name.status === "starred")
                .sort((a, b) => a.created_at.localeCompare(b.created_at));
              return (
                <li key={project.id}>
                  <Link
                    href={`/projects/${project.id}`}
                    className="group flex h-full flex-col gap-4 rounded-2xl bg-card p-5 shadow-card transition-shadow hover:shadow-lift"
                  >
                    <span className="name-type text-2xl">{project.title}</span>
                    {winner ? (
                      <span className="flex items-center gap-2 self-start rounded-lg bg-accent px-2.5 py-1 text-sm font-semibold text-accent-foreground">
                        <Crown className="size-4" /> {winner.name}
                      </span>
                    ) : kept.length > 0 ? (
                      <span className="flex flex-wrap gap-1.5">
                        {kept.slice(0, PREVIEW_COUNT).map((name) => (
                          <span key={name.name} className="rounded-lg bg-secondary px-2.5 py-1 text-sm font-semibold">
                            {name.name}
                          </span>
                        ))}
                        {kept.length > PREVIEW_COUNT && <span className="px-1 py-1 text-sm text-muted-foreground">+{kept.length - PREVIEW_COUNT}</span>}
                      </span>
                    ) : (
                      <span className="text-sm text-muted-foreground">Nothing kept yet</span>
                    )}
                    <span className="mt-auto flex items-center justify-between text-sm text-muted-foreground">
                      <span>
                        {kept.length + (winner ? 1 : 0)} kept of {project.names.length} names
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
      </div>
    </main>
  );
}
