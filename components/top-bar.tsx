"use client";

import { ChevronDown, Plus } from "lucide-react";
import Link from "next/link";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Logo } from "./logo";
import { ProfileMenu } from "./profile-menu";

type Props = { projects: { id: string; title: string }[]; email: string; currentTitle?: string; brief?: string };

export function TopBar({ projects, email, currentTitle, brief }: Props) {
  return (
    <header className="flex h-14 shrink-0 items-center gap-3 bg-card px-4 shadow-[0_1px_0_hsl(var(--border))]">
      <Logo href="/projects" />
      {projects.length > 0 && (
        <>
          <span className="text-muted-foreground/50">/</span>
          <DropdownMenu>
            <DropdownMenuTrigger className="flex max-w-[40vw] items-center gap-1 truncate rounded-lg px-2 py-1.5 text-sm font-medium hover:bg-secondary">
              <span className="truncate">{currentTitle ?? "Projects"}</span>
              <ChevronDown className="size-4 shrink-0 text-muted-foreground" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="max-w-xs">
              {projects.map((project) => (
                <DropdownMenuItem key={project.id} asChild>
                  <Link href={`/projects/${project.id}`}>{project.title}</Link>
                </DropdownMenuItem>
              ))}
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link href="/projects" className="flex items-center gap-2">
                  <Plus className="size-4" /> New project
                </Link>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </>
      )}
      {brief && <p className="hidden min-w-0 flex-1 truncate text-sm text-muted-foreground lg:block">Naming: {brief}</p>}
      <div className="ml-auto">
        <ProfileMenu email={email} />
      </div>
    </header>
  );
}
