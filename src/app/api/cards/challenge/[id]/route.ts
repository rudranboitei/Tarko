import { cardBlocked, challengeCard, png } from "@/lib/server/cards";
import { challengeById } from "@/lib/server/challenges";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const blocked = cardBlocked(request);
  if (blocked) return blocked;
  const challenge = await challengeById((await params).id);
  return challenge ? png(await challengeCard(challenge)) : new Response("Not found", { status: 404 });
}
