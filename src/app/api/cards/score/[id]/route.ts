import { cardBlocked, png, scoreCard } from "@/lib/server/cards";
import { resultCard } from "@/lib/server/results";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const blocked = cardBlocked(request);
  if (blocked) return blocked;
  const result = await resultCard((await params).id);
  return result ? png(await scoreCard(result)) : new Response("Not found", { status: 404 });
}
