import { NextResponse, type NextRequest } from "next/server";
import { configured } from "@/lib/env";
import { safeNext } from "@/lib/safe-next";
import { requestOrigin } from "@/lib/server/request-origin";
import { authClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const origin = requestOrigin(request);
  if (!configured()) return NextResponse.redirect(`${origin}/me?error=setup`);
  const next = safeNext(request.nextUrl.searchParams.get("next"));
  const supabase = await authClient();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: `${origin}/auth/callback?next=${encodeURIComponent(next)}`, skipBrowserRedirect: true },
  });
  return NextResponse.redirect(error || !data.url ? `${origin}/me?error=signin` : data.url);
}
