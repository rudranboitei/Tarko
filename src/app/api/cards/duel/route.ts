import { cardBlocked, duelCard, png } from "@/lib/server/cards";
import { resultCard } from "@/lib/server/results";

export async function GET(request: Request) {
  const blocked = cardBlocked(request);
  if (blocked) return blocked;
  const query = new URL(request.url).searchParams;
  const [a, b] = await Promise.all([resultCard(query.get("a") ?? ""), resultCard(query.get("b") ?? "")]);
  return a && b && a.day === b.day ? png(await duelCard(a, b)) : new Response("Not found", { status: 404 });
}
