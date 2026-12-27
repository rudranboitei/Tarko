import { MAX_PHOTO, saveAvatar } from "@/lib/server/avatar";
import { fail, player } from "@/lib/server/http";

/** Copies the signed-in person's Google picture. The address comes from their session, never from the request. */
export async function POST(request: Request) {
  const viewer = await player(request, "upload", 5);
  if (viewer instanceof Response) return viewer;
  if (!viewer.googlePhoto) return fail("No Google picture found", 404);
  const response = await fetch(viewer.googlePhoto, { redirect: "error", signal: AbortSignal.timeout(8000), cache: "no-store" }).catch(() => null);
  const data = response?.ok ? Buffer.from(await response.arrayBuffer()) : null;
  if (!data || data.length > MAX_PHOTO) return fail("Could not copy your Google picture", 502);
  const error = await saveAvatar(viewer, data);
  return error ? fail(error, 415) : Response.json({ ok: true });
}
