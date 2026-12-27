import { cachedBoard } from "@/lib/server/board";
import { getViewer } from "@/lib/server/viewer";
import { istDay, streak } from "@/lib/streak";
import { db, must } from "@/lib/supabase/admin";

const headers = { "Cache-Control": "no-store" };

/** What the daily popup may show. Signed-in players only, like the ranking itself. */
export async function GET() {
  const viewer = await getViewer().catch(() => null);
  if (!viewer?.complete || viewer.blocked) return Response.json({ champion: null, streak: 0 }, { headers });

  const yesterday = istDay(1);
  const [board, attempts] = await Promise.all([
    cachedBoard(yesterday, yesterday, null, viewer.id),
    db().from("attempts").select("day").eq("user_id", viewer.id).not("finished_at", "is", null).order("day", { ascending: false }).limit(1000),
  ]);
  const days = (must(attempts) ?? []).map((a) => a.day as string);
  const top = board.find((r) => r.rank === 1);

  return Response.json(
    {
      champion: top ? { userId: top.userId, name: top.name, district: top.district, photo: top.photo, score: top.score, me: top.userId === viewer.id } : null,
      // Zero once today's quiz is done: there is nothing left to save.
      streak: days.includes(istDay()) ? 0 : streak(days),
    },
    { headers },
  );
}
