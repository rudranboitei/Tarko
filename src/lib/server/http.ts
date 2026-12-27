import "server-only";
import { configured } from "@/lib/env";
import { db } from "@/lib/supabase/admin";
import { getViewer, type Viewer } from "./viewer";

export const fail = (error: string, status: number, code?: string) => Response.json({ error, code }, { status });

/** Rejects cross-site form posts. */
export function crossSite(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? new URL(request.url).host;
  try {
    return new URL(origin).host !== host;
  } catch {
    return true;
  }
}

export const clientIp = (request: Request) =>
  request.headers.get("x-real-ip") ?? request.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "local";

const memory = new Map<string, { start: number; hits: number }>();

/** This server's memory only: no database round trip. For unranked practice. */
export function allowLocal(key: string, max: number, seconds: number): boolean {
  const now = Date.now();
  if (memory.size > 5000) memory.clear();
  const entry = memory.get(key);
  if (!entry || now - entry.start > seconds * 1000) {
    memory.set(key, { start: now, hits: 1 });
    return true;
  }
  return ++entry.hits <= max;
}

/** Shared limit in the database; falls back to this server's memory if the database is not set up. */
export async function allow(key: string, max: number, seconds: number): Promise<boolean> {
  if (configured()) {
    const { data, error } = await db().rpc("hit_rate_limit", { p_key: key, p_max: max, p_seconds: seconds });
    if (!error) return data === true;
  }
  return allowLocal(key, max, seconds);
}

/** Common checks for routes that need a signed-in, unblocked player. */
export async function player(request: Request, action: string, perMinute: number): Promise<Viewer | Response> {
  if (crossSite(request)) return fail("Cross-site request refused", 403);
  const viewer = await getViewer();
  if (!viewer) return fail("Sign in first", 401, "signin");
  if (viewer.blocked) return fail("This account is blocked", 403, "blocked");
  if (!(await allow(`${action}:${viewer.id}`, perMinute, 60))) return fail("Too many requests. Wait a minute.", 429);
  return viewer;
}
