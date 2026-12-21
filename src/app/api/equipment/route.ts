import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { accountNotifications, equipment, follows, users } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { getServerLang } from "@/lib/i18n-server";
import { CATEGORIES, CATEGORY_MAP } from "@/lib/constants";
import { logActivity } from "@/lib/site-config";

export async function POST(req: Request) {
  const lang = await getServerLang();
  const isFr = lang === "fr";
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { error: isFr ? "Connexion requise" : "يجب تسجيل الدخول" },
        { status: 401 }
      );
    }
    if (user.isBlocked || user.accountStatus === "banned") {
      return NextResponse.json(
        { error: isFr ? "Compte suspendu" : "الحساب موقوف" },
        { status: 403 }
      );
    }
    if (user.verificationStatus !== "verified") {
      return NextResponse.json(
        {
          error: isFr
            ? "Votre identité doit être vérifiée avant de publier un équipement."
            : "يجب توثيق هويتك أولاً قبل نشر أي معدة.",
          code: "IDENTITY_NOT_VERIFIED",
          verificationStatus: user.verificationStatus,
        },
        { status: 403 }
      );
    }

    const body = await req.json();
    const title = String(body.title ?? "").trim();
    const description = String(body.description ?? "").trim();
    const category = String(body.category ?? "");
    const city = String(body.city ?? "").trim();
    const priceDay = Number(body.priceDay);
    const priceWeek = Number(body.priceWeek);
    const priceMonth = Number(body.priceMonth);

    if (title.length < 4) return NextResponse.json({ error: "عنوان المعدة قصير جداً" }, { status: 400 });
    if (description.length < 12) return NextResponse.json({ error: "أضف وصفاً أوضح (12 حرفاً على الأقل)" }, { status: 400 });
    if (!CATEGORY_MAP[category]) return NextResponse.json({ error: "الفئة غير صحيحة" }, { status: 400 });
    if (!city) return NextResponse.json({ error: "المدينة مطلوبة" }, { status: 400 });
    if (!(priceDay > 0)) return NextResponse.json({ error: "السعر اليومي مطلوب" }, { status: 400 });

    let images: string[] = Array.isArray(body.images)
      ? body.images
          .map((i: unknown) => String(i).trim())
          .filter((i: string) => i.startsWith("http") || /^data:image\/(jpeg|jpg|png|webp);base64,/i.test(i))
      : [];
    if (images.length === 0) {
      const cat = CATEGORIES.find((c) => c.slug === category)!;
      images = [cat.image];
    }

    const week = priceWeek > 0 ? priceWeek : priceDay * 6;
    const month = priceMonth > 0 ? priceMonth : priceDay * 22;

    const rows = await db
      .insert(equipment)
      .values({
        ownerId: user.id,
        title,
        description,
        category,
        subcategory: String(body.subcategory ?? "").trim() || null,
        city,
        address: String(body.address ?? "").trim() || null,
        priceDay,
        priceWeek: week,
        priceMonth: month,
        manufacturer: String(body.manufacturer ?? "").trim() || null,
        yearMade: Number(body.yearMade) || null,
        weight: String(body.weight ?? "").trim() || null,
        consumption: String(body.consumption ?? "").trim() || null,
        images: images.slice(0, 6),
        status: "active",
      })
      .returning({ id: equipment.id, status: equipment.status });

    const followers = await db.select({ followerId: follows.followerId }).from(follows).where(eq(follows.followingId, user.id));
    if (followers.length) await db.insert(accountNotifications).values(followers.map(({ followerId }) => ({ userId: followerId, actorId: user.id, type: "new_listing", title: "إعلان جديد من حساب كاتتابعو", message: `معدات جديدة: ${title}`, href: `/equipment/${rows[0].id}`, listingId: rows[0].id })));

    // Renters who publish their first item become dual-role users
    if (user.role === "renter") {
      await db.update(users).set({ role: "both" }).where(eq(users.id, user.id));
    }

    await logActivity({
      eventType: "equipment_created",
      path: `/equipment/${rows[0].id}`,
      userId: user.id,
      userName: user.name,
      userEmail: user.email,
      meta: `Published equipment: ${title}`,
    });

    return NextResponse.json({ ok: true, id: rows[0].id, status: rows[0].status });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "تعذّر نشر الإعلان" }, { status: 500 });
  }
}
