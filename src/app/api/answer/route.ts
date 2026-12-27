import { z } from "zod";
import { checkAnswer } from "@/lib/quiz";
import { allowLocal, clientIp } from "@/lib/server/http";
import { practicePool } from "@/lib/server/questions";
import { sessionClaims } from "@/lib/server/viewer";
import { db } from "@/lib/supabase/admin";

const Body = z.object({ questionId: z.number().int().positive(), choice: z.string().min(1).max(200) });

export async function POST(request: Request) {
  const body = Body.safeParse(await request.json().catch(() => null));
  if (!body.success) return Response.json({ error: "Invalid request" }, { status: 400 });
  if (!allowLocal(`practice:${clientIp(request)}`, 1200, 60))
    return Response.json({ error: "Too many requests" }, { status: 429 });
  const result = checkAnswer(await practicePool(), body.data.questionId, body.data.choice);
  if (!result) return Response.json({ error: "Unknown question or choice" }, { status: 404 });
  // Signed-in players may report a question only after answering it, so note that they did.
  try {
    const claims = await sessionClaims();
    if (claims) await db().from("practice_answers").upsert({ user_id: claims.sub, question_id: body.data.questionId }, { ignoreDuplicates: true });
  } catch (error) {
    console.error(error);
  }
  return Response.json(result, { headers: { "Cache-Control": "no-store" } });
}
