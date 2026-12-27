import "server-only";
import { db } from "@/lib/supabase/admin";

/** False until supabase/odia.sql has been run. */
export async function hasOdiaColumn() {
  const { error } = await db().from("questions").select("odia").limit(1);
  return !error;
}
