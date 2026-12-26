import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { equipment } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { getAdminSession } from "@/lib/admin-auth";
import { CATEGORY_MAP } from "@/lib/constants";
import { validListingImage } from "@/lib/image-validation";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, { params }: Ctx) {
  try {
    const [admin, user] = await Promise.all([getAdminSession(), getCurrentUser()]);
    if (!admin && !user) return NextResponse.json({ error: "يجب تسجيل الدخول" }, { status: 401 });
    const { id } = await params;
    const rows = await db.select().from(equipment).where(eq(equipment.id, id)).limit(1);
    const item = rows[0];
    if (!item) return NextResponse.json({ error: "الإعلان غير موجود" }, { status: 404 });

    const body = await req.json();

    // Private Owner Admin moderation
    if (admin) {
      const adminPatch: Record<string, unknown> = {};
      if (body.status === "active" || body.status === "rejected" || body.status === "pending") {
        adminPatch.status = body.status;
        adminPatch.rejectionReason = body.status === "rejected" ? String(body.rejectionReason ?? "مخالف لشروط النشر") : null;
      }
      if (typeof body.featured === "boolean") {
        adminPatch.featured = body.featured;
      }
      if (Object.keys(adminPatch).length > 0) {
        await db.update(equipment).set(adminPatch).where(eq(equipment.id, id));
        return NextResponse.json({ ok: true });
      }
    }

    if (!user) return NextResponse.json({ error: "غير مسموح" }, { status: 403 });

    // Owner only beyond this point
    if (item.ownerId !== user.id) return NextResponse.json({ error: "غير مسموح" }, { status: 403 });

    if (body.action === "boost") {
      const cost = body.cost === 100 ? 100 : body.cost === 20 ? 20 : 50;
      await db.update(equipment).set({ featured: true }).where(eq(equipment.id, id));
      return NextResponse.json({ ok: true, cost });
    }

    const patch: Record<string, unknown> = {};
    const textFields = ["title", "description", "subcategory", "city", "address", "manufacturer", "weight", "consumption"] as const;
    for (const f of textFields) if (body[f] !== undefined) {
      if (typeof body[f] !== "string" || body[f].length > (f === "description" ? 10000 : 160)) return NextResponse.json({ error: "بيانات غير صالحة" }, { status: 400 });
      patch[f] = body[f].trim() || null;
    }
    if (body.category !== undefined && CATEGORY_MAP[String(body.category)]) patch.category = String(body.category);
    for (const n of ["priceDay", "priceWeek", "priceMonth", "yearMade"]) {
      if (body[n] !== undefined) {
        const value = Number(body[n]);
        if (!Number.isFinite(value) || value < 0 || value > 10000000) return NextResponse.json({ error: "سعر غير صالح" }, { status: 400 });
        patch[n] = value || null;
      }
    }
    if (Array.isArray(body.images)) {
      patch.images = body.images
        .map((i: unknown) => String(i).trim())
        .filter(validListingImage)
        .slice(0, 6);
    }

    await db.update(equipment).set(patch).where(eq(equipment.id, id));
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Request failed");
    return NextResponse.json({ error: "تعذّر تحديث الإعلان" }, { status: 500 });
  }
}

export async function DELETE(_req: Request, { params }: Ctx) {
  try {
    const [admin, user] = await Promise.all([getAdminSession(), getCurrentUser()]);
    if (!admin && !user) return NextResponse.json({ error: "يجب تسجيل الدخول" }, { status: 401 });
    const { id } = await params;
    const rows = await db.select().from(equipment).where(eq(equipment.id, id)).limit(1);
    const item = rows[0];
    if (!item) return NextResponse.json({ error: "الإعلان غير موجود" }, { status: 404 });
    if (!admin && item.ownerId !== user?.id) return NextResponse.json({ error: "غير مسموح" }, { status: 403 });
    await db.delete(equipment).where(eq(equipment.id, id));
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Request failed");
    return NextResponse.json({ error: "تعذّر الحذف" }, { status: 500 });
  }
}
