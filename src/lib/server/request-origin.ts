import "server-only";
import type { NextRequest } from "next/server";

/**
 * The address the browser is actually on.
 * Next.js builds request.nextUrl from the dev server's hostname, so it stays on
 * http://localhost:3000 even when the app is opened from a phone over the LAN.
 * Read the forwarded/host headers instead.
 */
export function requestOrigin(request: NextRequest): string {
  const first = (value: string | null) => value?.split(",")[0]?.trim() || undefined;
  const host = first(request.headers.get("x-forwarded-host")) ?? first(request.headers.get("host"));
  if (!host) return request.nextUrl.origin;
  const forwardedProto = first(request.headers.get("x-forwarded-proto"))?.toLowerCase();
  const proto = forwardedProto?.replace(/:$/, "") || request.nextUrl.protocol.replace(/:$/, "");
  return `${proto}://${host}`;
}
