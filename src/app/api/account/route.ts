import { deleteAccount } from "@/lib/server/accounts";
import { crossSite, fail } from "@/lib/server/http";
import { getViewer } from "@/lib/server/viewer";
import { authClient } from "@/lib/supabase/server";

export async function DELETE(request: Request) {
  if (crossSite(request)) return fail("Cross-site request refused", 403);
  const viewer = await getViewer();
  if (!viewer) return fail("Sign in first", 401);
  // A blocked person may still delete their account.
  await deleteAccount(viewer.id);
  await (await authClient()).auth.signOut({ scope: "local" });
  return Response.json({ ok: true });
}
