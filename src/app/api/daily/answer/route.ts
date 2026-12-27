import { z } from "zod";
import { answerAttempt } from "@/lib/server/daily";
import { crossSite, fail } from "@/lib/server/http";
import { sessionClaims } from "@/lib/server/viewer";

const Body = z.object({
  attemptId: z.uuid(),
  questionId: z.number().int().positive(),
  // Empty when the time ran out before anything was tapped.
  choice: z.string().max(200),
});

export async function POST(request: Request) {
  if (crossSite(request)) return fail("Cross-site request refused", 403);
  const claims = await sessionClaims();
  if (!claims) return fail("Sign in first", 401, "signin");
  const body = Body.safeParse(await request.json().catch(() => null));
  if (!body.success) return fail("Invalid request", 400);
  const { attemptId, questionId, choice } = body.data;
  // Block check and rate limit happen inside this one database call.
  const outcome = await answerAttempt(claims.sub, attemptId, questionId, choice);
  if ("error" in outcome) {
    if (outcome.error === "BLOCKED") return fail("This account is blocked", 403, "blocked");
    if (outcome.error === "RATE_LIMIT") return fail("Too many requests. Wait a minute.", 429);
    return fail("That question is no longer open. Reload to continue.", 409, outcome.error);
  }
  return Response.json(outcome, { headers: { "Cache-Control": "no-store" } });
}
