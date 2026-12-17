import OpenAI from "openai";
import { zodTextFormat } from "openai/helpers/zod";
import type { z } from "zod";

export type AiResult<T> = { ok: true; data: T } | { ok: false; reason: "refusal" | "incomplete" | "empty" | "error" };

const TIMEOUT_MS = 12_000;

type ParsedResponse<T> = { status?: string; output: unknown[]; output_parsed: T | null };

/** Turns a parsed response into data, or names why there is none. */
export function readResponse<T>(response: ParsedResponse<T>): AiResult<T> {
  if (response.status === "incomplete") return { ok: false, reason: "incomplete" };
  if (response.output.some(isRefusal)) return { ok: false, reason: "refusal" };
  if (response.output_parsed === null) return { ok: false, reason: "empty" };
  return { ok: true, data: response.output_parsed };
}

function isRefusal(item: unknown): boolean {
  if (typeof item !== "object" || item === null || !("content" in item) || !Array.isArray(item.content)) return false;
  return item.content.some((part: unknown) => typeof part === "object" && part !== null && "type" in part && part.type === "refusal");
}

/** Asks the model for output matching `schema`. Never throws; user text belongs in `input`, never `instructions`. */
export async function generate<T>(args: { schema: z.ZodType<T>; name: string; instructions: string; input: string }): Promise<AiResult<T>> {
  try {
    // Built per call so tests and builds run without a key.
    const client = new OpenAI({ timeout: TIMEOUT_MS, maxRetries: 1 });
    const response = await client.responses.parse({
      model: process.env.OPENAI_MODEL!,
      instructions: args.instructions,
      input: args.input,
      reasoning: { effort: "none" },
      text: { format: zodTextFormat(args.schema, args.name) },
    });
    const result = readResponse(response);
    if (!result.ok) console.error(`AI call ${args.name} failed: ${result.reason}`);
    return result;
  } catch (error) {
    console.error(`AI call ${args.name} failed: ${error instanceof Error ? error.name : "unknown error"}`);
    return { ok: false, reason: "error" };
  }
}
