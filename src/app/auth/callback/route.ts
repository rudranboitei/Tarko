import { NextResponse, type NextRequest } from "next/server";
import { safeNext } from "@/lib/safe-next";
import { requestOrigin } from "@/lib/server/request-origin";
import { db } from "@/lib/supabase/admin";
import { authClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const origin = requestOrigin(request);
  const { searchParams } = request.nextUrl;
  const code = searchParams.get("code");
  if (code) {
    const supabase = await authClient();
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      let next = safeNext(searchParams.get("next"));
      // New players fill their details first.
      const profile = await db().from("profiles").select("name, age, gender, district").eq("id", data.user.id).maybeSingle();
      if (!profile.error && !(profile.data?.name && profile.data?.age && profile.data?.gender && profile.data?.district) && !next.startsWith("/welcome"))
        next = `/welcome?next=${encodeURIComponent(next)}`;
      return NextResponse.redirect(`${origin}${next}`);
    }
  }
  return NextResponse.redirect(`${origin}/me?error=signin`);
}
