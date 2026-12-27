import { z } from "zod";
import { fail, player } from "@/lib/server/http";
import { db } from "@/lib/supabase/admin";

const Body = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("question"), questionId: z.number().int().positive() }),
  z.object({ kind: z.enum(["name", "photo"]), userId: z.uuid() }),
]);

export async function POST(request: Request) {
  const viewer = await player(request, "report", 5);
  if (viewer instanceof Response) return viewer;
  const body = Body.safeParse(await request.json().catch(() => null));
  if (!body.success) return fail("Invalid request", 400);
  if (body.data.kind === "question") {
    const { error } = await db().rpc("report_question", { p_question: body.data.questionId, p_user: viewer.id });
    if (error?.message.includes("NOT_ANSWERED")) return fail("Answer the question before reporting it", 403);
    if (error) return fail("Could not report that question", 404);
  } else {
    const { error } = await db()
      .from("reports")
      .insert({ kind: body.data.kind, target_user: body.data.userId, reporter: viewer.id });
    // 23505: already reported by this person.
    if (error && error.code !== "23505") return fail("Could not send the report", 400);
  }
  return Response.json({ ok: true });
}
