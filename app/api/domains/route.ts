import { NextResponse } from "next/server";
import { z } from "zod";
import { errorResponse, readBody, requireUser } from "@/lib/api";
import { checkDomain, domainCandidates } from "@/lib/domains/domains";

export const maxDuration = 30;

const Body = z.object({ nameId: z.uuid() });

export async function POST(request: Request) {
  const user = await requireUser();
  if (!user.ok) return user.response;
  const body = await readBody(request, Body);
  if (!body.ok) return body.response;

  const { data: name } = await user.supabase.from("names").select("name").eq("id", body.body.nameId).maybeSingle();
  if (!name) return errorResponse("That name was not found.", 404);

  const domains = domainCandidates(name.name);
  const states = await Promise.all(domains.map((domain) => checkDomain(domain)));
  return NextResponse.json({ results: domains.map((domain, i) => ({ domain, state: states[i] })) });
}
