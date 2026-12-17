"use client";

import Link from "next/link";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { LogoutButton } from "./logout-button";

type Props = { projects: { id: string; title: string }[]; currentTitle?: string };

export function TopBar({ projects, currentTitle }: Props) {
  return (
    <header className="flex items-center justify-between gap-4">
      <Link href="/projects" className="name-type text-2xl">
        Namebreeder
      </Link>
      <div className="flex items-center gap-3">
        {projects.length > 0 && (
          <DropdownMenu>
            <DropdownMenuTrigger className="max-w-[45vw] truncate rounded border border-foreground bg-card px-3 py-2 text-sm font-semibold">
              {currentTitle ?? "Projects"}
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="max-w-xs">
              {projects.map((project) => (
                <DropdownMenuItem key={project.id} asChild>
                  <Link href={`/projects/${project.id}`}>{project.title}</Link>
                </DropdownMenuItem>
              ))}
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link href="/projects">New project</Link>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
        <LogoutButton />
      </div>
    </header>
  );
}
