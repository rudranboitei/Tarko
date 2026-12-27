import { ProfileSchema } from "@/lib/profile";
import { fail, player } from "@/lib/server/http";
import { db, must } from "@/lib/supabase/admin";

export async function PATCH(request: Request) {
  const viewer = await player(request, "profile", 10);
  if (viewer instanceof Response) return viewer;
  const body = ProfileSchema.safeParse(await request.json().catch(() => null));
  if (!body.success) return fail(body.error.issues[0].message, 400);
  must(await db().from("profiles").update(body.data).eq("id", viewer.id));
  return Response.json({ ok: true });
}
