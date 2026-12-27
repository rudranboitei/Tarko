import { z } from "zod";
import { practicePool } from "@/lib/server/questions";
import { buildRound } from "@/lib/quiz";
import { isRoundId } from "@/lib/rounds";

const Missed = z.array(z.coerce.number().int().positive()).max(500);

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isRoundId(id)) return Response.json({ error: "Unknown round" }, { status: 404 });
  const raw = new URL(request.url).searchParams.get("ids");
  const missed = Missed.safeParse(raw ? raw.split(",") : []);
  if (!missed.success) return Response.json({ error: "Invalid ids" }, { status: 400 });
  return Response.json(
    { questions: buildRound(await practicePool(), id, missed.data) },
    { headers: { "Cache-Control": "no-store" } },
  );
}
