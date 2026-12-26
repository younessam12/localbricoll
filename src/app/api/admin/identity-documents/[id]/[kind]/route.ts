import { get } from "@vercel/blob";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { identityDocuments } from "@/db/schema";
import { getAdminSession } from "@/lib/admin-auth";

type Context = { params: Promise<{ id: string; kind: string }> };
export const runtime = "nodejs";
export async function GET(_request: Request, { params }: Context) {
  if (!await getAdminSession()) return new NextResponse("Forbidden", { status: 403, headers: { "Cache-Control": "no-store" } });
  const { id, kind } = await params;
  const column = kind === "front" ? identityDocuments.idFrontUrl : kind === "back" ? identityDocuments.idBackUrl : kind === "selfie" ? identityDocuments.selfieUrl : null;
  if (!column) return new NextResponse("Not found", { status: 404, headers: { "Cache-Control": "no-store" } });
  const [doc] = await db.select({ url: column }).from(identityDocuments).where(eq(identityDocuments.id, id)).limit(1);
  if (!doc?.url) return new NextResponse("Not found", { status: 404, headers: { "Cache-Control": "no-store" } });
  const blob = await get(doc.url, { access: "private" });
  if (!blob) return new NextResponse("Not found", { status: 404, headers: { "Cache-Control": "no-store" } });
  return new Response(blob.stream, { headers: { "Content-Type": blob.blob.contentType || "image/jpeg", "Cache-Control": "private, no-store, max-age=0", "X-Content-Type-Options": "nosniff" } });
}
