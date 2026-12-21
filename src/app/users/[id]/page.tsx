import Link from "next/link";
import { notFound } from "next/navigation";
import { and, eq, sql } from "drizzle-orm";
import { MessageCircle, Package, Star, UsersRound } from "lucide-react";
import { db } from "@/db";
import { equipment, follows, reviews, users } from "@/db/schema";
import { getListings } from "@/lib/data";
import { getCurrentUser } from "@/lib/auth";
import { SiteShell } from "@/components/SiteShell";
import { EquipmentCard } from "@/components/EquipmentCard";
import { AccountIdentity } from "@/components/AccountIdentity";
import { ReportButton } from "@/components/ReportDialog";
import { FollowButton, FollowerCount } from "@/components/FollowButton";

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
  const followersCount = Number(followerRows[0]?.n ?? 0);
  const followingCount = Number(followingRows[0]?.n ?? 0);
  return <SiteShell><main dir="rtl" className="mx-auto max-w-7xl px-4 py-5 sm:px-6 sm:py-8">
    <section className="overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-sm">
      <div className="relative h-28 overflow-hidden bg-gradient-to-l from-[#0e3625] via-[#18583c] to-[#2b7850] sm:h-36"><div className="absolute -left-8 -top-16 h-52 w-52 rounded-full border border-white/10"/><div className="absolute left-28 top-9 h-28 w-28 rounded-full bg-white/5"/><div className="absolute -right-10 bottom-[-5rem] h-48 w-48 rounded-full border border-white/10"/></div>
      <div className="px-4 pb-5 sm:px-7 sm:pb-7"><div className="flex flex-wrap items-end gap-3 sm:gap-5"><AccountIdentity userId={person.id} name={person.name} avatarUrl={person.avatarUrl} verified={verified} size={96} subtitle={[person.city, `عضو من ${person.createdAt.toLocaleDateString("ar-MA", { year: "numeric", month: "long" })}`].filter(Boolean).join(" · ")} className="-mt-12 flex-1 items-end pb-1 sm:-mt-14" nameClassName="text-xl sm:text-2xl font-black"/></div>
        <div className="mt-5 grid grid-cols-3 divide-x divide-x-reverse divide-stone-100 rounded-2xl bg-stone-50 py-3 text-center">
          <div className="px-1"><Package className="mx-auto h-4 w-4 text-[#14432f]"/><p className="mt-1 text-sm font-black text-zinc-900">{listings.length}</p><span className="text-[10px] font-semibold text-stone-500">إعلان</span></div>
          <Link href={`/users/${person.id}/network?type=followers`} className="px-1"><UsersRound className="mx-auto h-4 w-4 text-[#14432f]"/><p className="mt-1 text-sm font-black text-zinc-900"><FollowerCount userId={person.id} initialCount={followersCount}/></p><span className="text-[10px] font-semibold text-stone-500">متابع</span></Link>
          <Link href={`/users/${person.id}/network?type=following`} className="px-1"><UsersRound className="mx-auto h-4 w-4 text-[#14432f]"/><p className="mt-1 text-sm font-black text-zinc-900">{followingCount}</p><span className="text-[10px] font-semibold text-stone-500">كيتابع</span></Link>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2.5">
          {reviewStats[0]?.count ? <span className="me-auto inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-2 text-xs font-bold text-amber-800"><Star className="h-4 w-4 fill-amber-400 text-amber-400"/>{Number(reviewStats[0].average).toFixed(1)} · {reviewStats[0].count} تقييم</span> : <span className="me-auto text-xs text-stone-400">مازال ما كايناش تقييمات</span>}
          {visitor?.id !== person.id && <><FollowButton userId={person.id} initialFollowing={isFollowing} initialFollowerCount={followersCount}/><Link href={`/dashboard/messages?with=${person.id}&from=${encodeURIComponent(`/users/${person.id}`)}`} className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-stone-200 px-4 text-sm font-bold text-zinc-700 hover:bg-stone-50"><MessageCircle className="h-4 w-4"/>صيفط ميساج</Link><ReportButton userId={person.id}/></>}
        </div>
      </div>
    </section>
    <section className="mt-7 sm:mt-9"><div className="mb-4 flex items-end justify-between"><div><p className="text-xs font-bold text-[#e47724]">معدات معروضة</p><h2 className="mt-1 text-xl font-black text-zinc-900">إعلانات {person.name}</h2></div><span className="text-xs text-stone-500 sm:text-sm">{listings.length} إعلان</span></div>{listings.length ? <div className="grid grid-cols-2 items-stretch gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-4">{listings.map((item) => <EquipmentCard key={item.id} item={item}/>)}</div> : <div className="rounded-2xl border border-stone-200 bg-white p-10 text-center text-sm text-stone-500">ما كاين حتى إعلان نشط دابا.</div>}</section>
  </main></SiteShell>;
}
