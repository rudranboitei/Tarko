import { startAttempt } from "@/lib/server/daily";
import { fail, player } from "@/lib/server/http";
import { istDay } from "@/lib/streak";

export async function POST(request: Request) {
  const viewer = await player(request, "start", 20);
  if (viewer instanceof Response) return viewer;
  if (!viewer.complete) return fail("Finish your details first", 403, "profile");
  try {
    return Response.json(await startAttempt(viewer.id, istDay()));
  } catch (error) {
    if ((error as Error).message.includes("ALREADY_PLAYED")) return fail("You already played today. Come back tomorrow.", 409);
    console.error(error);
    return fail("Today’s set could not be loaded", 500);
  }
}
