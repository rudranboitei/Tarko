import "server-only";
import { db, must } from "@/lib/supabase/admin";

export async function deleteAccount(userId: string) {
  const profile = must(await db().from("profiles").select("photo_path").eq("id", userId).maybeSingle());
  if (profile?.photo_path) await db().storage.from("avatars").remove([profile.photo_path]);
  const { error } = await db().auth.admin.deleteUser(userId);
  if (error) throw new Error(`Could not delete account: ${error.message}`);
}
