import "server-only";
import { cache } from "react";
import { adminEmails, configured, photoUrl } from "@/lib/env";
import { db, must } from "@/lib/supabase/admin";
import { authClient } from "@/lib/supabase/server";

export type Viewer = {
  id: string;
  email: string;
  googleName: string;
  googlePhoto: string | null;
  name: string | null;
  district: string | null;
  age: number | null;
  gender: string | null;
  photoPath: string | null;
  photo: string | null;
  blocked: boolean;
  isAdmin: boolean;
  complete: boolean;
};

/** Only Google's own picture host is ever fetched, and at a sharper size. */
function googlePicture(value: unknown): string | null {
  try {
    const url = new URL(String(value));
    if (url.protocol !== "https:" || !url.hostname.endsWith(".googleusercontent.com")) return null;
    return url.href.replace(/=s\d+-c$/, "=s256-c");
  } catch {
    return null;
  }
}

/** Reads the session token. With asymmetric signing keys this needs no network call. */
export const sessionClaims = cache(async () => {
  if (!configured()) return null;
  const { data } = await (await authClient()).auth.getClaims();
  return data?.claims ?? null;
});

export const getViewer = cache(async (): Promise<Viewer | null> => {
  const claims = await sessionClaims();
  if (!claims) return null;
  let profile = must(await db().from("profiles").select("*").eq("id", claims.sub).maybeSingle());
  if (!profile) {
    // Fails for a deleted account whose token has not expired yet.
    const made = await db().from("profiles").upsert({ id: claims.sub }).select("*").single();
    if (made.error) return null;
    profile = made.data;
  }
  const email = String(claims.email ?? "").toLowerCase();
  let isAdmin = false;
  if (email && adminEmails().includes(email)) {
    // Admins are rare, so they get the full server-side check.
    const { data } = await (await authClient()).auth.getUser();
    isAdmin = Boolean(data.user?.email_confirmed_at);
  }
  return {
    id: claims.sub,
    email,
    googleName: String(claims.user_metadata?.full_name ?? "").slice(0, 40),
    googlePhoto: googlePicture(claims.user_metadata?.avatar_url ?? claims.user_metadata?.picture),
    name: profile.name,
    district: profile.district,
    age: profile.age ?? null,
    gender: profile.gender ?? null,
    photoPath: profile.photo_path,
    photo: photoUrl(profile.photo_path),
    blocked: profile.blocked,
    isAdmin,
    complete: Boolean(profile.name && profile.age && profile.gender && profile.district),
  };
});
