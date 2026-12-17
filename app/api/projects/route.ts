import { NextResponse } from "next/server";
import { z } from "zod";
import { seedNames } from "@/lib/ai/breed";
import { checkLimit, errorResponse, readBody, requireUser } from "@/lib/api";

export const maxDuration = 60;

const TITLE_LENGTH = 40;
const Body = z.object({ brief: z.string().trim().min(3).max(200) });

export async function POST(request: Request) {
  const user = await requireUser();
  if (!user.ok) return user.response;
  const body = await readBody(request, Body);
  if (!body.ok) return body.response;
  const limited = await checkLimit(user.supabase, "seed");
  if (limited) return limited;

  const { brief } = body.body;
  const seeded = await seedNames(brief);
  if (!seeded.ok) return errorResponse(seeded.message, 502);

  const { data: project, error } = await user.supabase
    .from("projects")
    .insert({ title: brief.slice(0, TITLE_LENGTH), brief })
    .select("id")
    .single();
  if (error || !project) return errorResponse("The project could not be saved. Try again.", 500);

  const { error: namesError } = await user.supabase
    .from("names")
    .insert(seeded.names.map((name) => ({ ...name, project_id: project.id })));
  if (namesError) {
    await user.supabase.from("projects").delete().eq("id", project.id);
    return errorResponse("The project could not be saved. Try again.", 500);
  }
  return NextResponse.json({ projectId: project.id });
}
