import Link from "next/link";
import { notFound } from "next/navigation";
import { and, eq, sql } from "drizzle-orm";
import { MapPin, Star } from "lucide-react";
import { db } from "@/db";
import { equipment, follows, reviews, users } from "@/db/schema";
import { getListings } from "@/lib/data";
import { getCurrentUser } from "@/lib/auth";
import { SiteShell } from "@/components/SiteShell";
import { EquipmentCard } from "@/components/EquipmentCard";
import { Avatar } from "@/components/Media";
import { VerifiedBadge } from "@/components/VerifiedBadge";
import { ReportButton } from "@/components/ReportDialog";
import { FollowButton } from "@/components/FollowButton";

export const dynamic = "force-dynamic";
type Context = { params: Promise<{ id: string }> };

export default async function PublicUserPage({ params }: Context) {
  const { id } = await params;
  const [person] = await db.select({ id: users.id, name: users.name, avatarUrl: users.avatarUrl, city: users.city, createdAt: users.createdAt, identityStatus: users.identityStatus, verificationStatus: users.verificationStatus, accountStatus: users.accountStatus, isBlocked: users.isBlocked })
    .from(users).where(eq(users.id, id)).limit(1);
  if (!person) notFound();
  if (person.accountStatus === "banned" || person.isBlocked) return <SiteShell><main dir="rtl" className="mx-auto max-w-3xl px-4 py-16"><section className="rounded-3xl border border-stone-200 bg-white p-8 text-center shadow-sm"><h1 className="text-2xl font-black text-zinc-900">هاد الحساب موقوف</h1><p className="mt-2 text-sm text-stone-500">ما بقاش متاح للعموم.</p></section></main></SiteShell>;
  const [visitor, listings, reviewStats, followerRows, followingRows] = await Promise.all([
    getCurrentUser(),
    getListings({ ownerId: person.id, status: "active", limit: 100 }),
    db.select({ average: sql<number>`coalesce(avg(${reviews.rating}), 0)::float`, count: sql<number>`count(*)::int` }).from(reviews).innerJoin(equipment, eq(equipment.id, reviews.equipmentId)).where(and(eq(equipment.ownerId, person.id), eq(equipment.status, "active"))),
    db.select({ n: sql<number>`count(*)::int` }).from(follows).where(eq(follows.followingId, person.id)),
    db.select({ n: sql<number>`count(*)::int` }).from(follows).where(eq(follows.followerId, person.id)),
  ]);
  const isFollowing = visitor ? Boolean((await db.select({ id:follows.id }).from(follows).where(and(eq(follows.followerId,visitor.id),eq(follows.followingId,person.id))).limit(1))[0]) : false;
  const verified = person.identityStatus === "verified";
  return <SiteShell><main dir="rtl" className="mx-auto max-w-7xl px-4 py-8 sm:px-6"><section className="rounded-3xl border border-stone-200 bg-white p-5 shadow-sm sm:p-8"><div className="flex flex-wrap items-start gap-4"><Avatar name={person.name} src={person.avatarUrl} size={76}/><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h1 className="text-2xl font-black text-zinc-900">{person.name}</h1>{verified && <VerifiedBadge size={19} label="هوية مؤكدة"/>}</div><p className="mt-2 text-sm text-stone-500">عضو من {person.createdAt.toLocaleDateString("ar-MA", { year: "numeric", month: "long" })}</p><div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-stone-600">{person.city && <span className="inline-flex items-center gap-1"><MapPin className="h-4 w-4"/>{person.city}</span>}{reviewStats[0]?.count ? <span className="inline-flex items-center gap-1 font-bold text-amber-700"><Star className="h-4 w-4 fill-amber-400 text-amber-400"/>{Number(reviewStats[0].average).toFixed(1)} · {reviewStats[0].count} تقييم</span> : <span>مازال ما كايناش تقييمات</span>}<Link href={`/users/${person.id}/network?type=followers`} className="font-bold text-[#14432f]">{followerRows[0]?.n??0} متابع</Link><Link href={`/users/${person.id}/network?type=following`} className="font-bold text-[#14432f]">{followingRows[0]?.n??0} كيتابع</Link></div></div><div className="flex items-center gap-2">{visitor?.id!==person.id&&<FollowButton userId={person.id} initialFollowing={isFollowing}/>}<ReportButton userId={person.id} ownProfile={visitor?.id === person.id}/></div></div></section><section className="mt-8"><div className="mb-4 flex items-end justify-between"><div><p className="text-xs font-bold text-[#e47724]">معدات معروضة</p><h2 className="mt-1 text-xl font-black text-zinc-900">إعلانات {person.name}</h2></div><span className="text-sm text-stone-500">{listings.length} إعلان</span></div>{listings.length ? <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{listings.map((item) => <EquipmentCard key={item.id} item={item}/>)}</div> : <div className="rounded-2xl border border-stone-200 bg-white p-10 text-center text-sm text-stone-500">ما كاين حتى إعلان نشط دابا.</div>}</section></main></SiteShell>;
}
