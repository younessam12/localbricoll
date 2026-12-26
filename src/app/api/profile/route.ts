import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { CITIES } from "@/lib/constants";

export async function PATCH(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "يجب تسجيل الدخول" }, { status: 401 });
    const body = await req.json();
    if (body.plan !== undefined) return NextResponse.json({ error: "Plan changes require an authorized subscription." }, { status: 403 });
    const patch: Record<string, unknown> = {};
    if (typeof body.name === "string" && body.name.trim().length >= 2 && body.name.trim().length <= 120) patch.name = body.name.trim();
    if (typeof body.phone === "string" && body.phone.length <= 30) patch.phone = body.phone.trim() || null;
    if (typeof body.bio === "string") patch.bio = body.bio.trim().slice(0, 500);
    if (typeof body.avatarUrl === "string") {
      const avatar = body.avatarUrl.trim();
      if (avatar && (avatar.length > 2048 || !/^https:\/\//i.test(avatar))) return NextResponse.json({ error: "Invalid image URL." }, { status: 400 });
      patch.avatarUrl = avatar || null;
    }
    if (typeof body.city === "string" && (CITIES.includes(body.city) || body.city === "")) patch.city = body.city || null;
    if (["owner", "renter", "both"].includes(body.role)) patch.role = body.role;
    if (["ar", "en", "fr"].includes(body.language)) patch.language = body.language;

    await db.update(users).set(patch).where(eq(users.id, user.id));
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Profile update failed");
    return NextResponse.json({ error: "تعذّر تحديث الحساب" }, { status: 500 });
  }
}
