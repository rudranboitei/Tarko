import { revalidatePath } from "next/cache";
import { z } from "zod";
import { DISTRICTS } from "@/lib/districts";
import { fail, player } from "@/lib/server/http";
import { forget } from "@/lib/server/memo";
import { db } from "@/lib/supabase/admin";

const Body = z.object({ opponent: z.enum(DISTRICTS), days: z.union([z.literal(5), z.literal(7)]) });

const ERRORS: Record<string, [string, number]> = {
  BLOCKED: ["This account is blocked", 403],
  PROFILE: ["Set your name and district first", 403],
  SAME: ["Choose a different district from your own", 400],
  DAYS: ["Choose 5 or 7 days", 400],
  LIMIT: ["You can start 2 challenges a day. Try again tomorrow.", 429],
  BUSY: ["These two districts already have a challenge. Refresh and check.", 409],
};

export async function POST(request: Request) {
  const viewer = await player(request, "challenge", 5);
  if (viewer instanceof Response) return viewer;
  const body = Body.safeParse(await request.json().catch(() => null));
  if (!body.success) return fail("Choose a district and 5 or 7 days", 400);
  const { data, error } = await db().rpc("create_challenge", {
    p_user: viewer.id,
    p_opponent: body.data.opponent,
    p_days: body.data.days,
  });
  if (error) {
    console.error(error.message);
    return fail("The challenge could not be started", 500);
  }
  const out = data as { id?: string; error?: string };
  // An open challenge between the two already exists: send the player to it.
  if (out.error === "EXISTS") return Response.json({ id: out.id, existing: true });
  if (out.error) return fail(...(ERRORS[out.error] ?? ["The challenge could not be started", 400]));
  forget();
  revalidatePath("/");
  revalidatePath("/challenges");
  return Response.json({ id: out.id });
}
