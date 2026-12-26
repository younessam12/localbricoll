import { NextResponse, type NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  if (["POST", "PUT", "PATCH", "DELETE"].includes(request.method)) {
    const origin = request.headers.get("origin");
    const site = request.headers.get("sec-fetch-site");
    let validOrigin = true;
    if (origin) {
      try { validOrigin = new URL(origin).host === request.headers.get("host"); }
      catch { validOrigin = false; }
    }
    if (!validOrigin || site === "cross-site") return NextResponse.json({ error: "Request not allowed." }, { status: 403 });
    const length = Number(request.headers.get("content-length") || 0);
    if (length > 6 * 1024 * 1024) return NextResponse.json({ error: "Request too large." }, { status: 413 });
  }
  return NextResponse.next();
}
export const config = { matcher: "/api/:path*" };
