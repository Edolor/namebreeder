import { NextResponse } from "next/server";
import { z } from "zod";
import { checkLimit, errorResponse, readBody, requireUser } from "@/lib/api";
import { lookupOrigin } from "@/lib/origin/lookup";

export const maxDuration = 60;

const Body = z.object({ nameId: z.uuid() });

export async function POST(request: Request) {
  const user = await requireUser();
  if (!user.ok) return user.response;
  const body = await readBody(request, Body);
  if (!body.ok) return body.response;

  const { data: name } = await user.supabase.from("names").select("id, name, origin").eq("id", body.body.nameId).maybeSingle();
  if (!name) return errorResponse("That name was not found.", 404);
  if (name.origin) return NextResponse.json({ origin: name.origin });

  const limited = await checkLimit(user.supabase, "origin");
  if (limited) return limited;

  const lookup = await lookupOrigin(name.name, process.env.SITE_URL ?? "http://localhost:3000");
  // A rate limit or timeout says nothing about the word, so nothing is saved and the next star tries again.
  if (!lookup.ok) return errorResponse("The word's history is not loading right now. Try again shortly.", 503);

  await user.supabase.from("names").update({ origin: lookup.origin }).eq("id", name.id);
  return NextResponse.json({ origin: lookup.origin });
}
