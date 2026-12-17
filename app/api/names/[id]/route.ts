import { NextResponse } from "next/server";
import { z } from "zod";
import { errorResponse, readBody, requireUser } from "@/lib/api";
import type { NameRow } from "@/lib/types";

const Body = z.object({ status: z.enum(["new", "starred", "killed"]) });

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  if (!user.ok) return user.response;
  const body = await readBody(request, Body);
  if (!body.ok) return body.response;
  const { id } = await context.params;

  const { status } = body.body;
  const { data: name, error } = await user.supabase
    .from("names")
    .update({ status, decided_at: status === "new" ? null : new Date().toISOString() })
    .eq("id", id)
    .select("*")
    .maybeSingle<NameRow>();
  if (error) return errorResponse("That change could not be saved. Try again.", 500);
  if (!name) return errorResponse("That name was not found.", 404);
  return NextResponse.json({ name, conflict: null });
}
