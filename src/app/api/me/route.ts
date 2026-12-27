import { getViewer } from "@/lib/server/viewer";

export async function GET() {
  const v = await getViewer().catch(() => null);
  return Response.json(
    { user: v ? { id: v.id, name: v.name ?? v.googleName, photo: v.photo, isAdmin: v.isAdmin, complete: v.complete || v.blocked } : null },
    { headers: { "Cache-Control": "no-store" } },
  );
}
