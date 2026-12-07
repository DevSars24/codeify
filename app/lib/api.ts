import { NextResponse } from "next/server";
import type { ZodType } from "zod";

/** Uniform JSON error body: `{ error, ...extra }`. */
export function jsonError(
  message: string,
  status = 500,
  extra?: Record<string, unknown>,
  headers?: HeadersInit
): NextResponse {
  return NextResponse.json({ error: message, ...extra }, { status, headers });
}

/** Parses a JSON request body, returning `null` instead of throwing. */
export async function readJson<T = unknown>(req: Request): Promise<T | null> {
  try {
    return (await req.json()) as T;
  } catch {
    return null;
  }
}

/**
 * Parses and validates a JSON body against a zod schema.
 * On failure returns a ready-to-send 400 response.
 */
export async function parseBody<T>(
  req: Request,
  schema: ZodType<T>
): Promise<{ data: T; error: null } | { data: null; error: NextResponse }> {
  const raw = await readJson(req);
  if (raw === null) {
    return { data: null, error: jsonError("Request body must be valid JSON.", 400) };
  }

  const result = schema.safeParse(raw);
  if (!result.success) {
    return {
      data: null,
      error: jsonError("Validation Error", 400, { details: result.error.flatten().fieldErrors }),
    };
  }
  return { data: result.data, error: null };
}

/**
 * Extracts a JSON object from an LLM reply. Models often wrap JSON in code
 * fences or add a sentence around it, so fall back to the first `{...}` span.
 */
export function parseAIJson<T = Record<string, unknown>>(raw: string): T | null {
  const cleaned = raw.replace(/```json/gi, "").replace(/```/g, "").trim();
  try {
    return JSON.parse(cleaned) as T;
  } catch {
    const match = cleaned.match(/\{[\s\S]*\}/);
    if (!match) return null;
    try {
      return JSON.parse(match[0]) as T;
    } catch {
      return null;
    }
  }
}

/** HTTP status carried by an upstream/provider error, defaulting to 500. */
export function errorStatus(err: unknown): number {
  const status = (err as { status?: unknown } | null)?.status;
  return typeof status === "number" && status >= 400 && status <= 599 ? status : 500;
}

export function errorMessage(err: unknown, fallback: string): string {
  return err instanceof Error && err.message ? err.message : fallback;
}

/** Picks a random sample of up to `count` items without mutating the source. */
export function sample<T>(items: readonly T[], count: number): T[] {
  const pool = [...items];
  const take = Math.max(0, Math.min(count, pool.length));
  // Partial Fisher-Yates: unbiased, and only shuffles as far as needed.
  for (let i = 0; i < take; i++) {
    const j = i + Math.floor(Math.random() * (pool.length - i));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, take);
}

/** Coerces loose input (query strings, nulls) to an integer within bounds. */
export function clampInt(value: unknown, min: number, max: number, fallback: number): number {
  const n = typeof value === "number" ? value : typeof value === "string" ? Number(value) : NaN;
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, Math.trunc(n)));
}
