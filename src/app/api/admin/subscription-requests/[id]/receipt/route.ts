import { get } from "@vercel/blob";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { subscriptionRequests } from "@/db/schema";
import { getAdminSession } from "@/lib/admin-auth";

type Context = { params: Promise<{ id: string }> };

export const runtime = "nodejs";

export async function GET(_request: Request, { params }: Context) {
  if (!await getAdminSession()) return new NextResponse("Forbidden", { status: 403, headers: { "Cache-Control": "no-store" } });
  const { id } = await params;
  const [row] = await db.select({ url: subscriptionRequests.receiptReference }).from(subscriptionRequests).where(eq(subscriptionRequests.id, id)).limit(1);
  if (!row?.url) return new NextResponse("Not found", { status: 404 });
  const blob = await get(row.url, { access: "private" });
  if (!blob) return new NextResponse("Not found", { status: 404 });
  return new Response(blob.stream, {
    headers: {
      "Content-Type": blob.blob.contentType || "application/octet-stream",
      "Cache-Control": "private, no-store, max-age=0",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
