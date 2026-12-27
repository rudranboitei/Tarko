import "server-only";

export const supabaseUrl = () => process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const publishableKey = () => process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";
export const configured = () => Boolean(supabaseUrl() && publishableKey() && process.env.SUPABASE_SECRET_KEY);
export const adminEmails = () =>
  (process.env.ADMIN_EMAILS ?? "").split(",").map((e) => e.trim().toLowerCase()).filter(Boolean);
export const photoUrl = (path: string | null | undefined) =>
  path ? `${supabaseUrl()}/storage/v1/object/public/avatars/${path}` : null;
