import { NextResponse } from "next/server";
import { z } from "zod";
import { breed } from "@/lib/ai/breed";
import { checkLimit, errorResponse, readBody, requireUser } from "@/lib/api";
import { computeTaste, isKept } from "@/lib/taste/taste";
import type { NameRow, Rule } from "@/lib/types";

export const maxDuration = 60;

const Body = z.object({ projectId: z.uuid(), parentA: z.uuid(), parentB: z.uuid() });

export async function POST(request: Request) {
  const user = await requireUser();
  if (!user.ok) return user.response;
  const body = await readBody(request, Body);
  if (!body.ok) return body.response;
  const { projectId, parentA, parentB } = body.body;
  if (parentA === parentB) return errorResponse("Pick two different names.", 400);

  const [project, names, rules] = await Promise.all([
    user.supabase.from("projects").select("brief").eq("id", projectId).maybeSingle(),
    user.supabase.from("names").select("*").eq("project_id", projectId).returns<NameRow[]>(),
    user.supabase.from("rules").select("*").eq("project_id", projectId).returns<Rule[]>(),
  ]);
  const allNames = names.data ?? [];
  const first = allNames.find((name) => name.id === parentA);
  const second = allNames.find((name) => name.id === parentB);
  if (!project.data || !first || !second) return errorResponse("That project or name was not found.", 404);

  const limited = await checkLimit(user.supabase, "breed");
  if (limited) return limited;

  const result = await breed({
    brief: project.data.brief,
    parentA: first,
    parentB: second,
    taste: computeTaste(allNames),
    rules: rules.data ?? [],
    kept: allNames.filter((name) => isKept(name.status)).map((name) => name.name),
    killed: allNames.filter((name) => name.status === "killed").map((name) => name.name),
    rejected: [],
    // Killed names are included on purpose: a name the person threw out must never come back.
    existing: allNames.map((name) => name.name),
  });
  if (!result.ok) return errorResponse(result.message, 502);

  const { data: saved, error } = await user.supabase
    .from("names")
    .insert(result.names.map((name) => ({ ...name, project_id: projectId, parent_a: first.id, parent_b: second.id })))
    .select("*")
    .returns<NameRow[]>();
  if (error || !saved) return errorResponse("The new names could not be saved. Try again.", 500);
  return NextResponse.json({ names: saved, rejected: result.rejected, rounds: result.rounds });
}
