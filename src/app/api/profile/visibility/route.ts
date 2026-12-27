import { z } from "zod";
import { fail, player } from "@/lib/server/http";
import { db } from "@/lib/supabase/admin";

export async function PATCH(request: Request) {
  const viewer = await player(request, "profile", 10);
  if (viewer instanceof Response) return viewer;
  const body = z.object({ hidden: z.boolean() }).safeParse(await request.json().catch(() => null));
  if (!body.success) return fail("Invalid request", 400);
  const { error } = await db().from("profiles").update(body.data).eq("id", viewer.id);
  if (error) return fail("Could not save that. Try again.", 500);
  return Response.json({ ok: true });
}
