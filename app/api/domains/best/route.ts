import { NextResponse } from "next/server";
import { z } from "zod";
import { readBody, requireUser } from "@/lib/api";
import { bestDomain } from "@/lib/domains/domains";

export const maxDuration = 30;

const MAX_NAMES = 12;
const Body = z.object({ nameIds: z.array(z.uuid()).min(1).max(MAX_NAMES) });

/** The best clean domain for each of a batch of names, with the spellings checked, for the cards. */
export async function POST(request: Request) {
  const user = await requireUser();
  if (!user.ok) return user.response;
  const body = await readBody(request, Body);
  if (!body.ok) return body.response;

  const { data: names } = await user.supabase.from("names").select("id, name").in("id", body.body.nameIds);
  const found = await Promise.all((names ?? []).map(async (name) => [name.id, await bestDomain(name.name)] as const));
  return NextResponse.json({ best: Object.fromEntries(found) });
}
