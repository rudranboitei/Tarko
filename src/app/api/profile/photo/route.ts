import { MAX_PHOTO as MAX, saveAvatar } from "@/lib/server/avatar";
import { fail, player } from "@/lib/server/http";
import { db, must } from "@/lib/supabase/admin";

export async function POST(request: Request) {
  const viewer = await player(request, "upload", 5);
  if (viewer instanceof Response) return viewer;
  if (Number(request.headers.get("content-length") ?? 0) > MAX + 10_000) return fail("Photo must be 2 MB or less", 413);
  const file = (await request.formData().catch(() => null))?.get("photo");
  if (!(file instanceof File)) return fail("Choose a photo", 400);
  if (file.size > MAX) return fail("Photo must be 2 MB or less", 413);

  const error = await saveAvatar(viewer, Buffer.from(await file.arrayBuffer()));
  return error ? fail(error, 415) : Response.json({ ok: true });
}

export async function DELETE(request: Request) {
  const viewer = await player(request, "upload", 5);
  if (viewer instanceof Response) return viewer;
  must(await db().from("profiles").update({ photo_path: null }).eq("id", viewer.id));
  if (viewer.photoPath) await db().storage.from("avatars").remove([viewer.photoPath]);
  return Response.json({ ok: true });
}
