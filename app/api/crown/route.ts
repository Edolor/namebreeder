import { NextResponse } from "next/server";
import { z } from "zod";
import { generate } from "@/lib/ai/client";
import { CROWN_INSTRUCTIONS } from "@/lib/ai/prompts";
import { ReasonSchema } from "@/lib/ai/schemas";
import { checkLimit, errorResponse, readBody, requireUser } from "@/lib/api";
import type { NameRow } from "@/lib/types";

export const maxDuration = 60;

const Body = z.object({ nameId: z.uuid() });

export async function POST(request: Request) {
  const user = await requireUser();
  if (!user.ok) return user.response;
  const body = await readBody(request, Body);
  if (!body.ok) return body.response;

  const { data: name } = await user.supabase.from("names").select("*").eq("id", body.body.nameId).maybeSingle<NameRow>();
  if (!name) return errorResponse("That name was not found.", 404);
  const limited = await checkLimit(user.supabase, "crown");
  if (limited) return limited;

  const [project, rules, feedback] = await Promise.all([
    user.supabase.from("projects").select("brief").eq("id", name.project_id).single(),
    user.supabase.from("rules").select("label").eq("project_id", name.project_id),
    user.supabase.from("feedback").select("answer").eq("project_id", name.project_id).not("answer", "is", null).limit(10),
  ]);

  await user.supabase.from("names").update({ status: "starred" }).eq("project_id", name.project_id).eq("status", "crowned");
  await user.supabase.from("names").update({ status: "crowned", decided_at: new Date().toISOString() }).eq("id", name.id);

  const input = [
    `Chosen name: ${name.name}`,
    `Brief: ${project.data?.brief ?? ""}`,
    `Their rules: ${(rules.data ?? []).map((rule) => rule.label).join("; ") || "none"}`,
    `Their own words: ${(feedback.data ?? []).map((row) => row.answer).join("; ") || "none"}`,
    `The idea behind the name: ${name.story}`,
  ].join("\n");
  const result = await generate({ schema: ReasonSchema, name: "reason", instructions: CROWN_INSTRUCTIONS, input });
  // The crown stands even if the reason does not arrive; the name's own story is a fair stand-in.
  return NextResponse.json({ reason: result.ok ? result.data.reason : name.story });
}
