import { NextResponse } from "next/server";
import type { z } from "zod";
import { createClient } from "@/lib/supabase/server";

type Supabase = Awaited<ReturnType<typeof createClient>>;

const LIMIT_SHORT = { count: 40, minutes: 10 };
const LIMIT_DAY = { count: 200, minutes: 24 * 60 };

export function errorResponse(message: string, status: number): NextResponse {
  return NextResponse.json({ error: message }, { status });
}

/** The signed-in person's client and id, or a 401 ready to return. */
export async function requireUser(): Promise<
  { ok: true; supabase: Supabase; userId: string } | { ok: false; response: NextResponse }
> {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (!userId) return { ok: false, response: errorResponse("Please log in again.", 401) };
  return { ok: true, supabase, userId };
}

/** Parses a JSON body against `schema`, or returns a 400 ready to send. */
export async function readBody<T>(request: Request, schema: z.ZodType<T>): Promise<{ ok: true; body: T } | { ok: false; response: NextResponse }> {
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return { ok: false, response: errorResponse("That request was not in the expected shape.", 400) };
  return { ok: true, body: parsed.data };
}

/** Records one AI call, or returns a 429 when the person has made too many recently. */
export async function checkLimit(supabase: Supabase, kind: string): Promise<NextResponse | null> {
  const now = Date.now();
  const since = (minutes: number) => new Date(now - minutes * 60_000).toISOString();
  const [short, day] = await Promise.all(
    [LIMIT_SHORT, LIMIT_DAY].map((limit) =>
      supabase.from("ai_calls").select("id", { count: "exact", head: true }).gte("created_at", since(limit.minutes)),
    ),
  );
  if ((short.count ?? 0) >= LIMIT_SHORT.count || (day.count ?? 0) >= LIMIT_DAY.count) {
    return errorResponse("You are breeding very fast. Give it a few minutes.", 429);
  }
  await supabase.from("ai_calls").insert({ kind });
  return null;
}
