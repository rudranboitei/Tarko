import { z } from "zod";
import { nextQuestion } from "@/lib/server/daily";
import { crossSite, fail } from "@/lib/server/http";
import { sessionClaims } from "@/lib/server/viewer";

const Body = z.object({ attemptId: z.uuid() });

/** Asked for when the player is ready, so the question's clock does not run while they read. */
export async function POST(request: Request) {
  if (crossSite(request)) return fail("Cross-site request refused", 403);
  const claims = await sessionClaims();
  if (!claims) return fail("Sign in first", 401, "signin");
  const body = Body.safeParse(await request.json().catch(() => null));
  if (!body.success) return fail("Invalid request", 400);
  // Block check, rate limit and ownership happen inside this one database call.
  const state = await nextQuestion(claims.sub, body.data.attemptId);
  if ("error" in state) {
    if (state.error === "BLOCKED") return fail("This account is blocked", 403, "blocked");
    if (state.error === "RATE_LIMIT") return fail("Too many requests. Wait a minute.", 429);
    return fail("That quiz was not found. Reload to continue.", 404, state.error);
  }
  return Response.json(state, { headers: { "Cache-Control": "no-store" } });
}
