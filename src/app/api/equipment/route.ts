import { NextResponse } from "next/server";
import { and, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { accountNotifications, equipment, follows, users } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { getServerLang } from "@/lib/i18n-server";
import { CATEGORIES, CATEGORY_MAP } from "@/lib/constants";
import { logActivity } from "@/lib/site-config";
import { validListingImage } from "@/lib/image-validation";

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

    const now = new Date();
    if (
      user.plan === "pro" &&
      (user.subscriptionStatus !== "active" || !user.subscriptionEndAt || user.subscriptionEndAt.getTime() <= now.getTime())
    ) {
      await db.update(users).set({ plan: "free", subscriptionStatus: "inactive", subscriptionEndAt: null }).where(eq(users.id, user.id));
    }
    const isActivePro =
      user.plan === "pro" &&
      user.subscriptionStatus === "active" &&
      !!user.subscriptionEndAt &&
      user.subscriptionEndAt.getTime() > now.getTime();
    if (!isActivePro) {
      const [activeCount] = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(equipment)
        .where(and(eq(equipment.ownerId, user.id), eq(equipment.status, "active")));
      if ((activeCount?.count ?? 0) >= 3) {
        const error =
          lang === "fr"
            ? "Vous avez atteint la limite gratuite de 3 annonces actives. Passez à Pro pour publier des annonces illimitées."
            : lang === "en"
              ? "You have reached the Free plan limit of 3 active listings. Upgrade to Pro to publish unlimited listings."
              : "وصلتي للحد ديال الخطة المجانية: 3 إعلانات نشطة. طوّر للحساب Pro باش تنشر إعلانات بلا حدود.";
        return NextResponse.json({ error, code: "FREE_LISTING_LIMIT", maxActiveListings: 3 }, { status: 403 });
      }
    }

    const body = await req.json();
    const title = String(body.title ?? "").trim();
    const description = String(body.description ?? "").trim();
    const category = String(body.category ?? "");
    const city = String(body.city ?? "").trim();
    const priceDay = Number(body.priceDay);
    const priceWeek = Number(body.priceWeek);
    const priceMonth = Number(body.priceMonth);

    if (title.length < 4 || title.length > 160 || description.length > 10000 || city.length > 80) return NextResponse.json({ error: "بيانات الإعلان غير صالحة" }, { status: 400 });
    if (description.length < 12) return NextResponse.json({ error: "أضف وصفاً أوضح (12 حرفاً على الأقل)" }, { status: 400 });
    if (!CATEGORY_MAP[category]) return NextResponse.json({ error: "الفئة غير صحيحة" }, { status: 400 });
    if (!city) return NextResponse.json({ error: "المدينة مطلوبة" }, { status: 400 });
    if (!Number.isFinite(priceDay) || priceDay <= 0 || priceDay > 10000000 || !Number.isFinite(priceWeek) || !Number.isFinite(priceMonth)) return NextResponse.json({ error: "السعر اليومي مطلوب" }, { status: 400 });

    let images: string[] = Array.isArray(body.images)
      ? body.images
          .map((i: unknown) => String(i).trim())
          .filter(validListingImage)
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
    console.error("Request failed");
    return NextResponse.json({ error: "تعذّر نشر الإعلان" }, { status: 500 });
  }
}
