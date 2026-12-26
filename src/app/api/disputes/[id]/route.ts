import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { disputes } from "@/db/schema";
import { getAdminSession } from "@/lib/admin-auth";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, { params }: Ctx) {
  try {
    const admin = await getAdminSession();
    if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    const { id } = await params;
    const body = await req.json();
    const status = ["open", "resolved", "closed"].includes(body.status) ? body.status : "resolved";
    await db
      .update(disputes)
      .set({ status, resolution: String(body.resolution ?? "تمت معالجة النزاع من طرف فريق المنصة.") })
      .where(eq(disputes.id, id));
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Request failed");
    return NextResponse.json({ error: "فشل تحديث النزاع" }, { status: 500 });
  }
}
