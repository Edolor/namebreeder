import { NextResponse } from "next/server";
import { z } from "zod";
import { seedNames } from "@/lib/ai/breed";
import { checkLimit, errorResponse, readBody, requireUser } from "@/lib/api";
import { resolveStarterKeys } from "@/lib/landing/pairs";

export const maxDuration = 60;

const TITLE_LENGTH = 40;
const MAX_STARTERS = 8;
const Body = z.object({
  brief: z.string().trim().min(3).max(200),
  starterKeys: z.array(z.object({ pair: z.string().max(40), name: z.string().max(40) })).max(MAX_STARTERS).optional(),
});

export async function POST(request: Request) {
  const user = await requireUser();
  if (!user.ok) return user.response;
  const body = await readBody(request, Body);
  if (!body.ok) return body.response;
  const limited = await checkLimit(user.supabase, "seed");
  if (limited) return limited;

  const { brief, starterKeys = [] } = body.body;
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
    .insert([
      // A batch insert sends every row the union of all rows' columns, so a missing status would arrive as null.
      ...seeded.names.map((name) => ({ ...name, project_id: project.id, status: "new", decided_at: null })),
      ...resolveStarterKeys(starterKeys).map((name) => ({
        ...name, project_id: project.id, status: "starred", decided_at: new Date().toISOString(),
      })),
    ]);
  if (namesError) {
    await user.supabase.from("projects").delete().eq("id", project.id);
    return errorResponse("The project could not be saved. Try again.", 500);
  }
  return NextResponse.json({ projectId: project.id });
}
