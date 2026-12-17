import { NextResponse } from "next/server";
import { errorResponse, requireUser } from "@/lib/api";

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  if (!user.ok) return user.response;
  const { id } = await context.params;
  const { error } = await user.supabase.from("rules").delete().eq("id", id);
  if (error) return errorResponse("That rule could not be removed. Try again.", 500);
  return NextResponse.json({ ok: true });
}
