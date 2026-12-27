import "server-only";
import { configured, photoUrl } from "@/lib/env";
import { db, must } from "@/lib/supabase/admin";

/** Uploaded pictures for a few players. Anyone missing gets a cartoon face. */
export async function photosFor(ids: string[]): Promise<Record<string, string | null>> {
  if (!ids.length || !configured()) return {};
  const rows = must(await db().from("profiles").select("id, photo_path").in("id", ids)) ?? [];
  return Object.fromEntries(rows.map((r) => [r.id as string, photoUrl(r.photo_path as string | null)]));
}
