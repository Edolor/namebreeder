import { NextResponse } from "next/server";
import { z } from "zod";
import { generate } from "@/lib/ai/client";
import { QUESTION_INSTRUCTIONS } from "@/lib/ai/prompts";
import { QuestionSchema } from "@/lib/ai/schemas";
import { checkLimit, errorResponse, readBody, requireUser } from "@/lib/api";
import { isKept } from "@/lib/taste/taste";
import { traitLabel } from "@/lib/taste/labels";
import { TRAITS, type NameRow } from "@/lib/types";

export const maxDuration = 60;

const Body = z.object({ projectId: z.uuid(), nameId: z.uuid(), trait: z.enum(TRAITS) });

export async function POST(request: Request) {
  const user = await requireUser();
  if (!user.ok) return user.response;
  const body = await readBody(request, Body);
  if (!body.ok) return body.response;
  const { projectId, nameId, trait } = body.body;

  const { data: names } = await user.supabase.from("names").select("*").eq("project_id", projectId).returns<NameRow[]>();
  const changed = names?.find((name) => name.id === nameId);
  if (!names || !changed) return errorResponse("That name was not found.", 404);
  const limited = await checkLimit(user.supabase, "question");
  if (limited) return limited;

  const kept = isKept(changed.status);
  const others = names.filter((name) => name.id !== nameId && name.status !== "new" && isKept(name.status) !== kept && name.traits.includes(trait));
  const input = `${kept ? "Starred" : "Killed"}: ${changed.name}\n${kept ? "Previously killed" : "Previously kept"} (${traitLabel(trait)}): ${others.map((name) => name.name).join(", ")}`;
  const result = await generate({ schema: QuestionSchema, name: "question", instructions: QUESTION_INSTRUCTIONS, input });
  const asked = result.ok
    ? result.data
    : kept
      ? { question: `You usually drop names like this, but kept ${changed.name}. What worked?`, optionA: "The sound", optionB: "The meaning" }
      : { question: `You usually keep names like this, but not ${changed.name}. What was off?`, optionA: "The sound", optionB: "The meaning" };

  // Saved with no answer so it counts as asked, which resets the gap before the next question.
  await user.supabase.from("feedback").insert({ project_id: projectId, name_id: nameId, question: asked.question, answer: null });
  return NextResponse.json(asked);
}
