import "server-only";
import { createClient } from "@supabase/supabase-js";
import { supabaseUrl } from "@/lib/env";

/** Full-access client. Server only; bypasses row level security. */
export const db = () =>
  createClient(supabaseUrl(), process.env.SUPABASE_SECRET_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

/** Throws on a database error so failures are never mistaken for empty results. */
export function must<T>({ data, error }: { data: T; error: { message: string; code?: string } | null }): T {
  if (error) throw new Error(`Database: ${error.message}`);
  return data;
}
