import Link from "next/link";
import { BadgeCheck, CalendarCheck, Eye, Package, Plus, ShieldCheck } from "lucide-react";
import { PageHeader, StatCard, cardCls } from "@/components/ui";
import { EquipmentManager } from "@/components/equipment/EquipmentManager";
import { getListings } from "@/lib/data";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/db";
import { bookings } from "@/db/schema";
import { and, eq, inArray, sql } from "drizzle-orm";

export const dynamic = "force-dynamic";

export default async function MyEquipmentPage() {
  const user = (await getCurrentUser())!;
  const items = await getListings({ ownerId: user.id, limit: 100 });
  const activeIds = items.filter((i) => i.status === "active").map((i) => i.id);
  const activeBookings = activeIds.length
    ? await db
        .select({ n: sql<number>`count(*)::int` })
        .from(bookings)
        .where(and(eq(bookings.ownerId, user.id), inArray(bookings.equipmentId, activeIds), inArray(bookings.status, ["pending", "confirmed", "active"])))
    : [{ n: 0 }];

  const totalViews = items.reduce((s, i) => s + i.views, 0);
  const pendingCount = items.filter((i) => i.status === "pending").length;

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <PageHeader
        title="معداتي"
        description="أضف، عدّل، أبرز أو احذف إعلاناتك"
        action={
          <Link href="/dashboard/equipment/new" className="inline-flex items-center gap-2 rounded-xl bg-orange-600 px-5 py-2.5 text-sm font-extrabold text-white hover:bg-orange-700">
            <Plus className="h-4 w-4" /> إضافة معدة
          </Link>
        }
      />

      {user.verificationStatus !== "verified" && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-orange-200 bg-orange-50 px-5 py-3.5">
          <p className="text-xs font-extrabold text-zinc-900">
            {user.verificationStatus === "pending"
              ? "توثيق هويتك قيد المراجعة — سيتم فتح نشر المعدات فور الموافقة. / Vérification en cours d'examen."
              : "يجب توثيق هويتك (البطاقة الوطنية أو الجواز + سيلفي) قبل نشر معدات جديدة. / Vérifiez votre identité pour publier."}
          </p>
          <Link href="/verify-identity" className="rounded-xl bg-orange-600 px-4 py-2 text-xs font-black text-white hover:bg-orange-700">
            {user.verificationStatus === "pending" ? "عرض الحالة / Statut" : "توثيق الهوية / Vérifier"}
          </Link>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard icon={<Package className="h-5 w-5" />} label="إجمالي الإعلانات" value={items.length} />
        <StatCard icon={<BadgeCheck className="h-5 w-5" />} label="نشطة" value={items.filter((i) => i.status === "active").length} />
        <StatCard icon={<CalendarCheck className="h-5 w-5" />} label="حجوزات جارية" value={activeBookings[0].n} />
        <StatCard icon={<Eye className="h-5 w-5" />} label="إجمالي المشاهدات" value={totalViews.toLocaleString("en-US")} />
      </div>

      {pendingCount > 0 && (
        <div className={cardCls + " border-amber-200 bg-amber-50 px-5 py-3 text-xs font-bold text-amber-800"}>
          لديك {pendingCount} إعلان بانتظار مراجعة فريق الجودة قبل نشره للعموم.
        </div>
      )}

      <EquipmentManager items={items} />
    </div>
  );
}
