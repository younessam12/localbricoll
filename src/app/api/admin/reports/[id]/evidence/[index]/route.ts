import { get } from "@vercel/blob";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { reports } from "@/db/schema";
import { getAdminSession } from "@/lib/admin-auth";

type Context = { params: Promise<{ id: string; index: string }> };
export const runtime = "nodejs";
export async function GET(_request: Request, { params }: Context) {
  if (!await getAdminSession()) return new NextResponse("Forbidden", { status: 403, headers: { "Cache-Control": "no-store" } });
  const { id, index: rawIndex } = await params; const index = Number(rawIndex);
  const [report] = await db.select({ urls: reports.evidenceUrls }).from(reports).where(eq(reports.id, id)).limit(1);
  const url = Number.isInteger(index) && index >= 0 ? report?.urls[index] : undefined;
  if (!url) return new NextResponse("Not found", { status: 404, headers: { "Cache-Control": "no-store" } });
  const blob = await get(url, { access: "private" });
  if (!blob) return new NextResponse("Not found", { status: 404, headers: { "Cache-Control": "no-store" } });
  return new Response(blob.stream, { headers: { "Content-Type": blob.blob.contentType || "application/octet-stream", "Cache-Control": "private, no-store, max-age=0", "X-Content-Type-Options": "nosniff" } });
}
