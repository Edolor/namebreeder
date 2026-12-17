import { NextResponse } from "next/server";
import { z } from "zod";
import { generate } from "@/lib/ai/client";
import { RULE_INSTRUCTIONS } from "@/lib/ai/prompts";
import { cleanRules } from "@/lib/ai/rules";
import { RulesSchema } from "@/lib/ai/schemas";
import { checkLimit, errorResponse, readBody, requireUser } from "@/lib/api";
import type { Rule } from "@/lib/types";

export const maxDuration = 60;

const Body = z.object({
  projectId: z.uuid(),
  nameId: z.uuid().nullable(),
  text: z.string().trim().min(1).max(300),
  question: z.string().max(300).nullable(),
});

export async function POST(request: Request) {
  const user = await requireUser();
  if (!user.ok) return user.response;
  const body = await readBody(request, Body);
  if (!body.ok) return body.response;
  const { projectId, nameId, text, question } = body.body;

  const [project, name, rules] = await Promise.all([
    user.supabase.from("projects").select("id").eq("id", projectId).maybeSingle(),
    nameId ? user.supabase.from("names").select("name").eq("id", nameId).maybeSingle() : Promise.resolve({ data: null }),
    user.supabase.from("rules").select("*").eq("project_id", projectId).returns<Rule[]>(),
  ]);
  if (!project.data) return errorResponse("That project was not found.", 404);
  const limited = await checkLimit(user.supabase, "rules");
  if (limited) return limited;

  await user.supabase.from("feedback").insert({ project_id: projectId, name_id: nameId, question, answer: text });

  const context = [name.data ? `About the name: ${name.data.name}` : null, question ? `Question asked: ${question}` : null, `They said: ${text}`];
  const result = await generate({ schema: RulesSchema, name: "rules", instructions: RULE_INSTRUCTIONS, input: context.filter(Boolean).join("\n") });
  const existing = rules.data ?? [];
  const fresh = result.ok ? cleanRules(result.data.rules, existing) : [];
  if (fresh.length === 0) return NextResponse.json({ rules: [] });

  if (fresh.some((rule) => rule.kind === "max_syllables")) {
    await user.supabase.from("rules").delete().eq("project_id", projectId).eq("kind", "max_syllables");
  }
  const { data: saved } = await user.supabase
    .from("rules")
    .insert(fresh.map((rule) => ({ ...rule, project_id: projectId })))
    .select("*")
    .returns<Rule[]>();
  return NextResponse.json({ rules: saved ?? [] });
}
