import Link from "next/link";
import { Heart } from "lucide-react";
import { PageHeader, EmptyState } from "@/components/ui";
import { EquipmentCard } from "@/components/EquipmentCard";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/db";
import { favorites } from "@/db/schema";
import { desc, eq } from "drizzle-orm";
import { enrichListing } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function FavoritesPage() {
  const user = (await getCurrentUser())!;
  const favs = await db.query.favorites.findMany({
    where: eq(favorites.userId, user.id),
    with: { equipment: { with: { owner: true, reviews: true } } },
    orderBy: [desc(favorites.createdAt)],
  });
  const items = favs.map((f) => enrichListing(f.equipment as never));

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <PageHeader title="المفضلة" description={`${items.length} معدّة محفوظة للرجوع إليها لاحقاً`} />
      {items.length === 0 ? (
        <EmptyState
          icon={<Heart className="h-7 w-7" strokeWidth={1.7} />}
          title="قائمة المفضلة فارغة"
          description="اضغط على رمز القلب في أي بطاقة معدة لحفظها هنا ومقارنتها لاحقاً."
          action={
            <Link href="/equipment" className="rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-700">
              تصفح المعدات
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {items.map((it) => (
            <EquipmentCard key={it.id} item={it} favorite />
          ))}
        </div>
      )}
    </div>
  );
}
