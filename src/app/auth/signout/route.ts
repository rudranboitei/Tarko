import { NextResponse, type NextRequest } from "next/server";
import { configured } from "@/lib/env";
import { crossSite, fail } from "@/lib/server/http";
import { requestOrigin } from "@/lib/server/request-origin";
import { authClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  if (crossSite(request)) return fail("Cross-site request refused", 403);
  if (configured()) await (await authClient()).auth.signOut();
  return NextResponse.redirect(new URL("/", requestOrigin(request)), 303);
}
